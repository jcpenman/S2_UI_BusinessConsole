//Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

/**
 * @author BHTI
 */
angular.module('BC.todoPoeplePicker', []).directive('todoPeoplePicker', ['UtilService','PeoplePickerService',function(UtilService,PeoplePickerService){
	return {
		  restrict: 'E, A, C',
	      link: function (scope, element, attrs, controller) {
	    	  
	    	  var utilService = UtilService;
	    	  var peoplePickerService = PeoplePickerService;
	    	  var localElement = element;
	    	  var localScope = scope;
	    	  
	    	  localScope.peoplePickerService = peoplePickerService;
	    	  localScope.utilService = UtilService;
	    	  var peoplePickerTemplateURL = "/socialBPMCommon/pages/base/peoplePickerPartials.html";
	    	  
	    	  
	    	  	var launchBCPeoplePicker = function(){
	    	  		peoplePickerService.launchBCPeoplePicker(peoplePickerTemplateURL,"",peoplePickerService.PEOPLE_PICKER_TYPE_CONSTANT.CALLBACK,localScope,"",function(list){
		   				localElement.closest(".bc-gt-assignTo").find("input").val(list);
		   			});
	    	  	}
	    	  	
	    	  
	    		  localElement.unbind('click').click(function(){
		    		  
						var groupTaskAssignToApplyCallback = function(scope,element){
							CAF.model("jsf:defaultForm:peoplePickerDialog:applyButton").element.onclick=function(){
								setTimeout(function(){
									var modal=CAF.model("jsf:defaultForm:peoplePickerDialog");
									if(modal){
										modal.hide();
									}
								},100);
							CAF.model(this).go();
								var timeout = setInterval(function() {
									if (typeof jQuery("#selectedHidden").val() !="undefined") {
										var list =jQuery("#selectedHidden").val();
										element.closest("td").find("input").val(list);
										jQuery("#selectedHidden").val("");
										clearInterval(timeout);
									}
								}, 500);
							};
						};
						
						var groupTaskIncludeSuccessCallback = function(){
							CAF.model("jsf:resetForm:peoplePickerClean").go();
							CAF.model("jsf:defaultForm:peoplePickerDialog")['toggle']();
							groupTaskAssignToApplyCallback(scope,localElement);
						}
						
						if(utilService.isTrue(localScope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.DISABLE_PEOPLE_PICKER_CLASSIC_VIEW))){
							launchBCPeoplePicker();
					   }else{
						   if(CAF.model("jsf:defaultForm:peoplePickerDialog") == null){
								scope.gadgetService.includePeoplePicker(groupTaskIncludeSuccessCallback,PARAM_CONSTANTS.EMPTY,scope);
							}else{
								groupTaskIncludeSuccessCallback();
							}
					   }
		    		  
						
					});
	      }
	  };
}]);