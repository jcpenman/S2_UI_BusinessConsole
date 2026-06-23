/**
 * 
 */


// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.


'use strict';
//Add your angular modules/services/directives here

angular.module("BC.admintabselect2", []).directive('adminTabSelect2dir',['EventBus', 'SharedService', 'PartialsLoaderService', function (eventBus, SharedService, PartialsLoaderService) {
return {
    restrict: 'E, A, C',
    link: function (scope, element, attrs, controller) { 
    	
        var partialsLoaderService = PartialsLoaderService;
        var tags = function() {            	
      		jQuery.ajax({
      	         type: "GET",
      	         dataType: "json",
      	         url: REST_URLS.TASK_INBOX_GET.url,
      	         success: function(data){			
      				var inboxTags = Object.values(data);
					  var assignedTags = scope.sharedService.acceptMultipleTimesTaskTypes;
					  if(assignedTags === null){
						  assignedTags = [];
					  }
      				 registerTagHandler(inboxTags, assignedTags);         				
      	         },
          		error: function (xhr) {		    			
          			registerTagHandler([]);
                  }
      	     });
			};
        
			var registerTagHandler = function(tagsArray, assignedTags){
				 jQuery("#array_tag_handler").tagHandler({
						assignedTags : assignedTags,
						availableTags : tagsArray,
						onAdd: function(tag) {
							if(tag.trim() == ""){
								return false;
							}
							if (tagsArray.indexOf(tag) < 0) {
								var alertMessage = "Provide valid task inbox name";
								partialsLoaderService.launchAlertBox(alertMessage);
								return false;
							}
							 if ((/[^a-zA-Z0-9-_ ]+?/g.test(tag))) {					
								var alertMessage=" Tag \'"+tag+ "\' you entered is not valid. ";			
								partialsLoaderService.launchAlertBox(alertMessage);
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
							scope.addTags(tag);	
							jQuery("#array_tag_handler").tagHandler('reload');
							 										
						},
						onDelete: function(tag) {
							if(jQuery("#array_tag_handler").tagHandler("getTags").indexOf(tag) > -1){
								scope.deleteTags(tag);
							}							
							return true;
						}					
						
					});
			  };
			  
			  tags();
 
    }
};
}]);
