// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module('BC.qltabledashboard', [])
.directive('qltabledashboard', ['$routeParams','$window','CaseService','ProcessService','RestServiceProvider','EventBus','$sce','LocalizationService', function($routeParams,$window,CaseService,ProcessService,RestServiceProvider,EventBus,sce,LocalizationService) {
  return {
	  restrict: 'E, A, C',
	  transclude:false,
	  templateUrl:'/socialBPMCommon/pages/base/QLTable.xhtml',
	  scope:{
		rowdata:"=",
		rowtype:"@",
		childCount : "=",
		userpreference:"=",
		qlprocesstaskscolumns:"=",
		selectedTaskdetailsTab: "=",
		getstatus: "&",
		subtype :"=",
		secondarydetails:"&",
		actionParam1:"&"
	  },
      link: function (scope, element, attrs, controller) {
    	  scope.routeParams = $routeParams;
    	  scope.caseService = CaseService;
    	  scope.processService = ProcessService;
    	  scope.restClient = RestServiceProvider;
    	  scope.localizationService=LocalizationService;
    	  scope.i18n = scope.localizationService.dictionary;
    	  scope.eventBus = EventBus;
    	  scope.col1HTMLElement = {};
    	  scope.col2HTMLElement = {};
    	  scope.col3HTMLElement = {};
    	  
  	/*	scope.changeStatusForCaseProcess = function(process, status, index){
  			scope.indexOfRecord = index;
  			scope.status = status;
  			var activityId = {};
  			if(status=='stop'){
  				activityId=process.processStopInstanceId;
  			}else{
  				activityId=process.processIntanceId;
  			}
  			var pathParams = scope.routeParams.caseTypeId + "/" + process.caseInstanceId + "/processes/" + status + "/" + activityId;
  			scope.restClient.invoke(REST_URLS.CASE_PROCESS_CHANGE_STATUS_POST, function(response,status, headers, config,scope) {
  					scope.eventBus.fireEvent(NotificationConstants.SUCCESS,scope.status +"successfully invoked on the process");
  					if(scope.status == "start")
  			  			scope.rowdata[scope.indexOfRecord].status = "Started";
  			  		else
  			  			scope.rowdata[scope.indexOfRecord].status = "Ready";
  				}, function(response,status, headers, config,$scope) {
  					scope.eventBus.fireEvent(NotificationConstants.ERROR,"Unable to invoke " + scope.status + "on the process.");
  				},"","",scope,pathParams);
  					
		}*/
  		  		
  	/*	scope.gotoUrl = function(url, childCount,selectedTaskdetailsTab){
  			url = url + selectedTaskdetailsTab;
  			if(childCount > 0)
  				url = url + "&showChildTasks=true";
  			$window.location.href=url;
  			
  		};*/
    	scope.invokeAction1 = function(){
    		if(scope.subtype == 'case'){
    			//action payload - optional, please pass it as object with keys as parameters
    			scope.actionParam1({'param1':arguments[0],'param2':arguments[1],'param3':arguments[2]});
    		}
    	};
    	
		scope.getSecondaryDetails = function(){
			if(scope.subtype == 'case'){
				scope.secondarydetails({'caseTypeId':arguments[0],'caseInstanceId':arguments[1],'instanceId':arguments[2]});
			} else {
				scope.secondarydetails({'instanceId':arguments[0],'pKey':arguments[1], 'processKey':arguments[1]});
			}
  		};
  		
  		scope.getQuickLinkHTMLElement = function(taskTypeId, column, columnValue, type, id){
			if(!scope.col1HTMLElement[type])
				scope.col1HTMLElement[type] = {};
			if(!scope.col2HTMLElement[type])
				scope.col2HTMLElement[type] = {};
			if(!scope.col3HTMLElement[type])
				scope.col3HTMLElement[type] = {};
				
	  			var qlSpecsForTaskType = scope.qlprocesstaskscolumns[taskTypeId];
	  			if(qlSpecsForTaskType){
	  				var fieldId = qlSpecsForTaskType[column];
	  			}else{
	  				var fieldId;
	  				if(column == TASK_QUICKLINKS_CONSTANTS.FIRST_COLUMN)
	  					fieldId = TASK_QUICKLINKS_CONSTANTS.TASK_ID;
	  				else if (column == TASK_QUICKLINKS_CONSTANTS.SECOND_COLUMN)
	  					fieldId = TASK_QUICKLINKS_CONSTANTS.NAME;
	  				else
	  					fieldId = TASK_QUICKLINKS_CONSTANTS.STATUS;
	  			}
	  				
	  			//Handle special processing.
	  			var columnElement;
	  			if(columnValue && columnValue != ""){
	  				if(fieldId == TASK_QUICKLINKS_CONSTANTS.STATUS){
	  					columnElement = "<img class=" + scope.getstatus({'statusName':columnValue}) + " src='' alt=''></img>";
	  				}else if (fieldId == TASK_QUICKLINKS_CONSTANTS.COLLABORATION_TASK){
	  					columnElement = "<img class=\'bc-img-icon-collaboration\'  src=\"\" alt=''/>";
	  				}else{//Normal scenario : Just display the columnValue as text 
	  					columnElement = "<div>" + columnValue + "</div>";
	  				}
	  			}else
	  				columnElement = "<div>&nbsp;</div>";
	  			if(column == TASK_QUICKLINKS_CONSTANTS.FIRST_COLUMN)
	  				scope.col1HTMLElement[type][id] = sce.trustAsHtml(columnElement);
	  			else if (column == TASK_QUICKLINKS_CONSTANTS.SECOND_COLUMN)
	  				scope.col2HTMLElement[type][id] = sce.trustAsHtml(columnElement);
	  			else
	  				scope.col3HTMLElement[type][id] = sce.trustAsHtml(columnElement);
  		};
  		
  		element.find(".paginate").paginate({
  			showRefresh : false,
  			showPageList : false,
  			
  			showFirstLastButtons:false,
  			compactView:true
  			
  		});
      }
  };
}]);
