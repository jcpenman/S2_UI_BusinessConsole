// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module("BC.casetypeSettings", []).directive('casetypeSettings', ['EventBus','RestServiceProvider','$compile','SharedService',function(eventBus,restClient,$compile,sharedService) {
	var settingsTemplate = '<div class="control-group">'+
		'<label class="control-label" >{{sharedService.i18n.SBPCORI1006}}</label>'+
		'<div class="controls">'+
	 		'<select class="activity-stream-type-dropdown full-width" data-ng-model="config.params.caseTypeId">'+
				'<option data-ng-repeat="caseName in allCaseNames"  value="{{caseName.caseTypeId}}">{{caseName.name}}</option>'+
	  		'</select>'+
		'</div>'+
	  '</div>';
	return {
		restrict:'E,A,C',
		compile: function(element,attrs){
			
			var link = function(scope,element){
				
				var handler = function(eventType,payload){
					scope.allCaseNames = payload;
					scope.sharedService = sharedService;
					element.replaceWith($compile(settingsTemplate)(scope));
				};
				eventBus.addEventListener(EventConstants.CASE_SETTINGS_LOADED,handler);
				
				scope.$on("$destory",function(){
					eventBus.removeEventListener(EventConstants.CASE_SETTINGS_LOADED,handler);
				});
				
			};
			
			/**
			 * Load case type names
			 * @param config
			 */
			var loadCaseTypeNames = function(){
				var pathparam = CANDYBARTYPE_CONSTANTS.CASETYPE;
				restClient.invoke(REST_URLS.CANDYBARS_GET, function(response) {
					if(response){
						if(response.caseTypeCandybars != undefined){
							var allCaseNames = new Array();
							var caseTypeCandybars = response.caseTypeCandybars;
							for(var i=0;i<caseTypeCandybars.length;i++){
								var caseType = {
										'caseTypeId':caseTypeCandybars[i].candybarType.caseTypeID,
										'name':caseTypeCandybars[i].candybarType.caseTypeName + "(" + caseTypeCandybars[i].candybarType.caseAppName +")"
								};
								allCaseNames.push(caseType);
							}
							//update the case names
							eventBus.fireEvent(EventConstants.CASE_SETTINGS_LOADED,allCaseNames);
						}
					}else{
						eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.TASKNAME_FETCH_ERROR_MESSAGE,"source":"case_settings"});
					}
				},function(response){
					eventBus.fireEvent(NotificationConstants.ERROR,{"message": MessageConstants.RESTCALL_ERROR + REST_URLS.CANDYBARS_GET.url,"source":"case_settings"});
				},"","","",pathparam);
			};
			
			loadCaseTypeNames();
			
			return {
				post:link
			};
		}
	};
}]);