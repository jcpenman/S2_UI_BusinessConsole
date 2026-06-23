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

angular.module('BC.bizdataincludedirective',[]).directive('bizdataincludedirective',['$compile','$location',function($compile,loc) {
    return {
           restrict: 'E, A, C',
        link: function (scope, element, attrs, controller) {  
        	
        	var _selfScope = scope; 
        	
        	
        	// remove if any existing event to avoid the multiple rest call.
        	_selfScope.eventBus.removeEventListener(EventConstants.TASK_ACTION_SUCCESS);
        	_selfScope.eventBus.addEventListener(EventConstants.TASK_ACTION_SUCCESS,function(eventType,payload){
        		loadBusinessDataPortlet();
        	});
        	
        	var loadBusinessDataPortlet = function(){
        		// For BC gadgets task ID, taskAppName, taskTypeName are available under config object. For Custom gadgets, make it part of scope.
        	   	if( (scope.taskID && scope.taskTypeName && scope.taskAppName)  || (scope.validateConfig && scope.validateConfig(scope.config)) ){
            	    
        	   		var _taskID = "";
                	var _taskTypeName = "";
                	var _taskAppName = "";
                	
        	   		if(scope.taskID && scope.taskTypeName && scope.taskAppName){
        	   			_taskID = scope.taskID;
        	        	_taskTypeName = scope.taskTypeName;
        	        	_taskAppName = scope.taskAppName;
        	   		}else{
        	   			_taskID = scope.config.params.taskID;
        	        	_taskTypeName = scope.config.params.taskTypeName;
        	        	_taskAppName = scope.config.params.taskAppName;
        	   		}
        	   		
                    var taskTypeName = _taskTypeName.replace(/ /g,'').replace(/\./g,'').replace(/-/g,'');
                    if(_selfScope.src == undefined){                    
                    		var src = "/portlet/" + _taskAppName + "___" + taskTypeName + "view?sh.taskID=" + _taskID + "&shell=shell.blank";
                    }else{
                    		var src = _selfScope.src+"?sh.taskID=" + _taskID + "&shell=shell.blank";; 
                    	}
                    
                    if(scope.config && scope.config.params.finishUrl && scope.config.params.finishUrl.trim()!=""){
                    	var uri = scope.config.params.finishUrl;
                		src = src +"&sh.finishUrl=" + encodeURIComponent(uri);
                	}else{
                		if(scope.config && scope.config.params.finishUrl && scope.config.params.finishUrl.trim()==""){
                			var uri = "/business.console#" + loc.url();
                		}
                		else if(scope.config){
                			if(loc.absUrl().contains("business.console.gadgets"))
                				{
                				var uri = "/business.console.gadgets#" + loc.url();
                				}
                			else if(loc.absUrl().contains("business.console.dbo")){
                				var uri = "/business.console.dbo#" + loc.url();
                			}
                			else{
                				var uri = "/business.console#" + loc.url();
                			}
                		}
                		else
                			{
                			  var url =  loc.url();
                			  if(url)
                				  {
                				  var splitedUrl = url.split("taskDetail")[0];
                				  if(splitedUrl && splitedUrl.trim()!="")
                					  {
                					  	  if(splitedUrl.contains("My%20Inbox"))
                						  {
                					  		  var uri = "/business.console#" + "/inbox/defaultInbox/My%20Inbox/";
                						  }
                						  else
                					      {
                							  var uri = "/business.console#" + splitedUrl;
                					      }
                		             }
                				  else
                					  {
                					  var uri = "/business.console#";
                					  }
                      			  
                				  }
                			  else
                				  {
                				  var uri = "/business.console#";
                				  }
                			                 			
                			}
                		src = src +"&sh.finishUrl=" + encodeURIComponent(uri);
                	}
                    
                    
                 	scope.$http({
                           method: 'GET',
                           url: src
                         }).then(function successCallback(response) {
                                
                                var responseNoScripts = response.data.stripScripts(); 
                                var parseHTML=jQuery.parseHTML(responseNoScripts);
                                
                                // SBP-3208 : Checking for MWS login page in case of session loss.
                                if(responseNoScripts.contains("wm_login-password") && responseNoScripts.contains("wm_login-username")){
                					window.location.reload();
                                	_selfScope.$location.url(_selfScope.$location.url());
                                } else {
                                    if(_selfScope.acceptUrl == true){
                                    	scope.eventBus.fireEvent(EventConstants.CLOSE_ACCEPT_TASK_URL_WINDOW);
                                    	updatePreference();
                                    }
                                    
                                    jQuery.each( parseHTML, function( i, el ) {
                                 	   if(el.id=="page"){
                                 		   element.empty();
                                 		   element.append($compile(jQuery(el).html())(scope)); 
                                 	   }
                                 	});
                                    evalScriptsBizData(response.data);
                                }
                         }, function errorCallback(response) {
                         	
                        	 if(_selfScope.src == undefined){
                        		 checkPortletAlias();
                        	 }
                         });
            		
            	}
        	};
        	
        	var checkPortletAlias = function(){
        		 var taskTypeId;
        		 var taskId;
        		 if(_selfScope.taskDetails && _selfScope.taskDetails.taskTypeId){
        		         taskTypeId = _selfScope.taskDetails.taskTypeId
        		         taskId = _selfScope.taskDetails.id;
        		         _selfScope.taskAppName = _selfScope.taskDetails.taskType.taskAppName;
        		 }else if(_selfScope && _selfScope.config && _selfScope.config.params && _selfScope.config.params.taskTypeId){
        		         taskTypeId = _selfScope.config.params.taskTypeId;
        		         taskId = _selfScope.config.params.taskID;
        		         _selfScope.taskAppName = _selfScope.config.params.taskAppName;
        		 }
        		 if(taskTypeId){
        		         
        		         var PORTLET_ALIAS_URL =  taskTypeId + TASK_DETAILS_CONSTANTS.DETAILS_PAGE_ALIAS_SUFFIX + 
        		         	TASK_DETAILS_CONSTANTS.BUSINESS_DATA_QUERY_PARAM.replace("{0}",taskId);
        		         
        		         scope.$http({
        		     method: 'GET',
        		     url: PORTLET_ALIAS_URL
        		   }).then(function successCallback(response) {
        		          var responseNoScripts = response.data.stripScripts(); 
        		          var parseHTML=jQuery.parseHTML(responseNoScripts);
        		          jQuery.each( parseHTML, function( i, el ) {
        		            if(el.id=="page"){
        		                    element.empty();
        		                    element.append($compile(jQuery(el).html())(scope)); 
        		            }
        		         });
        		      evalScriptsBizData(response.data);
        		   },function errorCallback(response) {
        		          if(_selfScope.src == undefined){
        		                  checkPreferences(); 	// If portlet alias too modified then try to fetch it 
        		                  						//from preference and launch modal dialog to configure accordingly.
        		          }else{
        		                  _selfScope.eventBus.fireEvent(NotificationConstants.ERROR, 
        		                		  {"message":MessageConstants.RESTCALL_ERROR + src,"source":_selfScope.instance});
        		         }
        		  });
        		 }
        	};
        	
        	var checkPreferences = function()
        	{
        		var parameters = [];
        		parameters.push({"name":"preferenceType",value:PREFERENCE_CONSTANTS.SBP_TASK_PREFERENCES});
           	 	scope.restClient.invoke(REST_URLS.GET_USER_PREFERENCES,function(response) {
           	 		taskBusinessDataURL = response.taskBusinessDataURL[0];
           	 		
           	 		_selfScope.taskBusinessDataURL = (taskBusinessDataURL == "null" || taskBusinessDataURL =="") ? new Object() : JSON.parse(taskBusinessDataURL);
           	 		
           	 		if(Object.keys(_selfScope.taskBusinessDataURL).length == 0 || _selfScope.taskBusinessDataURL[_selfScope.taskAppName] == undefined){
           	 		 _selfScope.acceptUrl = true;
	           	 		jQuery("#acceptNewTaskTypeModal").modal({
							backdrop : false,
							keyboard : true,
							show : true
						});
           	 		}else{
           	 			_selfScope.acceptUrl = false;
           	 			var payload = {};
           	 			payload.src = _selfScope.taskBusinessDataURL[_selfScope.taskAppName];
           	 			_selfScope.eventBus.fireEvent(EventConstants.LOAD_BUSINESS_DATA_PORTLET,payload);
           	 		}
        	 	},function(response){
        	 		_selfScope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.GET_USER_PREFERENCES.url,"source":_selfScope.instance});
				}, parameters, null, null, "taskBusinessDataURL");
           	 
        	};
        	
        	var updatePreference = function()
        	{
        		
        		var userPreferencesInput= new Array();
        		_selfScope.taskBusinessDataURL[_selfScope.taskAppName]=_selfScope.src;
        		
        		userPreferencesInput.push({"preferenceName" : "taskBusinessDataURL","preferenceValue":JSON.stringify(_selfScope.taskBusinessDataURL),"preferenceType":PREFERENCE_CONSTANTS.SBP_TASK_PREFERENCES} );
    			var postJson ="{\"userPreferenceInput\":"+JSON.stringify(userPreferencesInput)+"}";
    			
    	        scope.restClient.invoke(REST_URLS.POST_USER_PREFERENCES,
    		        	function(response, status, headers, config, scope) {
    	        				_selfScope.eventBus.fireEvent(NotificationConstants.SUCCESS,MessageConstants.BIZ_DATA_URL_SUCCESS_NOTIFICATION);
    		        	},
    			        function(response, status, headers, config, scope) {
    		        		_selfScope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.POST_USER_PREFERENCES.url,"source":_selfScope.instance});
    			        }, "",postJson);
        		
        	};
        	
        	loadBusinessDataPortlet();
        	
        	 //remove the existing listener if any to avoid multiple REST calls.
        	scope.eventBus.removeEventListener(EventConstants.LOAD_BUSINESS_DATA_PORTLET,function(){});
        	scope.eventBus.addEventListener(EventConstants.LOAD_BUSINESS_DATA_PORTLET,function(eventType,payload){
        		if(payload && payload.taskAppName && payload.taskTypeName && payload.taskID){
        			_selfScope.config.params.taskAppName = payload.taskAppName;
        			_selfScope.config.params.taskTypeName = payload.taskTypeName;
        			_selfScope.config.params.taskID =  payload.taskID;
        		}
        		_selfScope.src = payload.src;
        		loadBusinessDataPortlet();
        	});
       
           
        },
        controller: ['$scope', '$http','EventBus', function($scope, $http,eventBus) {
            $scope.$http=$http;
            $scope.$on('$destroy',function(){
            	eventBus.removeEventListener(EventConstants.LOAD_BUSINESS_DATA_PORTLET);
            });
        }]
    };
  }]);
