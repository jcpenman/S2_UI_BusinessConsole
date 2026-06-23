// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.


'use strict';

var evalScriptsBizData = function(data) {
    var externals = [], internals = [];

    /* separate external script libs from internal (literal) script content */
    var scripts = data.match(/<script[^>]*>[^\v]*?<\/script>/gi);
    if (scripts != null) {
        for (var i = 0, s; s = scripts[i]; i++) {
            var a = s.match(/^[^>]*src\s*=\s*["']?([^\s>'"]+)/i); /* find script src url */
    
            if (a && a[1]) {
                var unescapeHTML=a[1].unescapeHTML();
                if(a[1].unescapeHTML().match("general.js") == null){
                	externals.push(unescapeHTML);
                }
    
            } else {
                a = s.match(/[^>]*>(?:[\s\/]*(?:<!--|<!\[CDATA\[))?([^\v]*)<\/script>/i); /* find script content to eval (skip html comment/cdata start) */
                if (a && a[1]) {
                    var js = a[1].replace(/(--|\]\])>\s*$/, ""); /* skip html comment/cdata end  */
    
                    var inline = js.match(/CAF.inlineScript\s*\([^\)]+\)/g); /* find CAF.inlineScript invocations  */
                    for (j = 0; inline && j < inline.length; j++) {
    
                        var b = inline[j].match(/["']([^'"]*)['"](?:,\s*["']([^'"]*))?/); /* find CAF.inlineScript url and optional id */
                        if (b) {
                            var url = (b[1] || "").unescapeHTML(), id = b[2];

                            /* if inlineScript has an id (like "controls/dialog"), load via id */
                            if (id) {
                                if (!Library.isRegistered(id))
                                    Library.register(id, url);
                                externals.push(id);
                            /* if inlineScript doesn't have id, but has an url (which it should), load via url */
                            } else if (url) {
                                externals.push(url);
                            }
                        }
                    }
    
                    internals.push(inline && inline.length ? js.replace(/CAF.inlineScript/g, "void") : js);
                }
            }
        }
    }

    /* load external script libs one by one, then eval internal scripts */
    var evalNext = function() {
        if (externals.length && typeof(Library) != "undefined") {
            Library.load(externals.shift(), evalNext);
            return;
        }
		var exceptions = [];
        for (var i = 0, s; s = internals[i]; i++) {
			try{
            CAF._staticEval(s);
			} catch(err) {
				exceptions.push(err);
			}
		}
		/*WMC-3620 throw exceptions after loop */
		if(exceptions && exceptions.length > 0) {
			throw exceptions;
		}
    };
    evalNext();
}

angular.module('BC.starttaskincludedirective',[]).directive('starttaskincludedirective',['$compile',function($compile) {
    return {
           restrict: 'E, A, C',
        link: function (scope, element, attrs, controller) {  
        	
        	var _selfScope = scope; 
        	
        	//watch src for any changes
        	scope.$watch(function(){
        		return [attrs.src];
        		}, function(){
        		loadStartTaskPortlet();
        	}, true);
        	
        	//loads the start task portlet
        	var loadStartTaskPortlet = function(){
        	   	if( attrs.src ){
            	    
        	   		var src = attrs.src;
                    
                 	scope.$http({
                           method: 'GET',
                           url: src
                         }).then(function successCallback(response) {
                                
                                var responseNoScripts = response.data.stripScripts(); 
                                var parseHTML=jQuery.parseHTML(responseNoScripts);
                                
                                if(_selfScope.acceptUrl == true){
                                	scope.eventBus.fireEvent(EventConstants.CLOSE_ACCEPT_TASK_URL_WINDOW);
                                	updatePreference();
                                }
                                
                                jQuery.each( parseHTML, function( i, el ) {
                             	   if(el.id){
                             		   element.empty();
                             		   element.append($compile(jQuery(el).html())(scope)); 
                             	   }
                             	});
                                evalScriptsBizData(response.data);
                         }, function errorCallback(response) {
                    		 _selfScope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + src,"source":_selfScope.instance});
                         });
            		
            	}
        	};
           
        },
        controller: ['$scope', '$http','EventBus', function($scope, $http,eventBus) {
            $scope.$http=$http;
            $scope.$on('$destroy',function(){
            	eventBus.removeEventListener(EventConstants.LOAD_BUSINESS_DATA_PORTLET);
            });
        }]
    };
  }]);
