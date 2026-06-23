
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module('SBPM.tags', []).directive('sbpmtags', ['$timeout','PartialsLoaderService', function (timer,PartialsLoaderService) {	
    return {
    	restrict: 'E, A, C',
        link: function (scope, elem, attrs, ctrl) { 
           var partialsLoaderService = PartialsLoaderService;
           var tags = function() {            	
         		jQuery.ajax({ 
         	         type: "GET",
         	         dataType: "json",
         	         url: REST_URLS.TASK_GUIDANCE_DATA.url+ '/' + scope.selectedTaskId,
         	         success: function(data){			
         				var sbpmTags = data.tagList;
         				scope.setTags(sbpmTags);
         				 var tagsArray = scope.getTags();
         				 registerTagHandler(tagsArray);         				
         	         },
             		error: function (xhr) {		    			
             			registerTagHandler([]);
                     }
         	     });
			};
           
			var registerTagHandler = function(tagsArray){
				 jQuery("#array_tag_handler").tagHandler({
						assignedTags : tagsArray,
						availableTags : scope.tagNameList,
						onAdd: function(tag) {
							if(tag.trim() == ""){
								return false;
							}
							 if ((/[^a-zA-Z0-9-_ ]+?/g.test(tag))) {					
								var alertMessage=" Tag \'"+tag+ "\' you entered is not valid. ";			
								partialsLoaderService.launchAlertBox(alertMessage);
								jQuery("#array_tag_handler").tagHandler('reload');
								return false;
							 }						 
							 var upperCasedArray = jQuery.map(jQuery("#array_tag_handler").tagHandler("getTags"), function(item, index) {
								    return item.toUpperCase();
								});
							 var upperCaseTag = tag.toUpperCase();
							 if(upperCasedArray.indexOf(upperCaseTag) > -1){
								 jQuery("#array_tag_handler").tagHandler('reload');
								 return false;
							 }								
							scope.addTags(scope.taskDetails.id, tag);	
							jQuery("#array_tag_handler").tagHandler('reload');
							 										
						},
						onDelete: function(tag) {
							if(jQuery("#array_tag_handler").tagHandler("getTags").indexOf(tag) > -1){
								scope.deleteTags(scope.taskDetails.id, tag);
							}							
							return true;
						}					
						
					});
			  };
			scope.$watch('loadSbpmTagsForTask', function(newValue, oldValue) {				
				if(scope.loadSbpmTagsForTask){
					scope.restClient.invoke(REST_URLS.GET_ALL_TAGS, function(response,status, headers, config,scope) {
						var tagList = response.tagList;
						var tagNameList = new Array();
						if(tagList){
							for(var i=0;i<tagList.length;i++){
								tagNameList.push(tagList[i].keywordName);
							}
						}
						scope.tagNameList = tagNameList;
						tags();
					}, function(response,status, headers, config,scope) {
						scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.GET_ALL_TAGS.url,"source":scope.instance});
					},null,"",scope);
					
					
				}				
			});
        }
    };
}]);
