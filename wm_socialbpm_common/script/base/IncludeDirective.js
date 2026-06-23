// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module('BC.includedirective', [])
.directive('includedirective',['$compile',function($compile) {
	  return {
		  restrict: 'E, A, C',
	      link: function (scope, element, attrs, controller) {   	  
	    	  var src = element.attr("src");
	    	  var invalidURL = (src.startsWith('{{') && src.endsWith('}}'));
	    	  if(!invalidURL){
	    	  scope.$http({
	    		  method: 'GET',
	    		  url: src
	    		}).then(function successCallback(response) {
	    			//element.append(response.data);
	    			
	    			var responseNoScripts = response.data.stripScripts(); 
	    			
	    	/*		if(element.attr("escape-colon") && element.attr("escape-colon") == "true"){
	    				var replaceIdPattern = "id=\"jsf:[-_0-9A-Za-z]*\"";
	    				var replaceNamePattern = "name=\"jsf:[-_0-9A-Za-z]*\"";
	    			
	    				var matchedIds = responseNoScripts.match(new RegExp(replaceIdPattern,"g"));
	    				var matchedNames = responseNoScripts.match(new RegExp(replaceNamePattern,"g"));

	    				for(var i=0;i<matchedIds.length;i++){
	    					var originalText = matchedIds[i];
	    					var replaceText = matchedIds[i].replace("jsf:","jsf_");
	    					responseNoScripts = responseNoScripts.replace(originalText,replaceText);
	    				}
	    				
	    				for(var i=0;i<matchedNames.length;i++){
	    					var originalText = matchedNames[i];
	    					var replaceText = matchedNames[i].replace("jsf:","jsf_");
	    					responseNoScripts = responseNoScripts.replace(originalText,replaceText);
	    				}
	    				
	    			}*/
	    			
	    	    	element.append($compile(responseNoScripts)(scope)); 
	    	    	response.data.evalScripts(); 
	    			
	    		}, function errorCallback(response) {
	    			
	    		});
	    	  }
	      },
	      controller: ['$scope', '$http', function($scope, $http) {
	          $scope.$http=$http;
	      }]
	  };
	}]);
