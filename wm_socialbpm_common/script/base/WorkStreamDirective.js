// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module('SBPM.workstreamtypes', []).directive('workstreamtypes',['PermissionService','SharedService', function (PermissionService,SharedService) {
    return {
        restrict: 'E, A, C',
        
        link: function (scope, element, attrs, controller) {
        	
        	var selfScope = scope;
        	scope.sharedService = SharedService;
        	
        	element.find(".showHideWorkStreamTypes").unbind("click").bind("click",function(){
        		
        		selfScope.restClient.invoke(REST_URLS.CANDYBARS_GET,function(response,status,headers,config){
        			if(response){
        				selfScope.eventBus.fireEvent(EventConstants.SHOW_WORKSTREAM_TYPE_CONFIG,response);
        			}
        		},function(response,status,headers,config){
        			selfScope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.CANDYBARS_GET.url,"source":selfScope.instance} );
        		},"","",selfScope,CANDYBARTYPE_CONSTANTS.ALL_TYPES);
        	});
        	
        	
        	scope.eventBus.removeEventListener(EventConstants.SHOW_WORKSTREAM_TYPE_CONFIG);
        	scope.eventBus.addEventListener(EventConstants.SHOW_WORKSTREAM_TYPE_CONFIG,function(eventType,payload){
        		
        		selfScope.taskTypesHiddenList = [];
        		selfScope.taskTypesShownList = [];
        		
        		selfScope.processTypesHiddenList = [];
        		selfScope.processTypesShownList = [];
        		
        		selfScope.caseTypesHiddenList = [];
        		selfScope.caseTypesShownList = [];

        		if(payload.processTypeCandybars){
        			for(var i=0;i<payload.processTypeCandybars.length;i++){
						if(selfScope.sharedService.workStreamHiddenTypes.hiddenProcessTypes.indexOf(payload.processTypeCandybars[i].candybarType.processKey) >-1){
							selfScope.processTypesHiddenList.push(payload.processTypeCandybars[i]);
						}else{
							selfScope.processTypesShownList.push(payload.processTypeCandybars[i]);
						}
					}
        		}
				if(payload.taskTypeCandybars){
					for(var i=0;i<payload.taskTypeCandybars.length;i++){
						if(selfScope.sharedService.workStreamHiddenTypes.hiddenTaskTypes.indexOf(payload.taskTypeCandybars[i].candybarType.taskTypeID) >-1){
							selfScope.taskTypesHiddenList.push(payload.taskTypeCandybars[i]);
						}else{
							selfScope.taskTypesShownList.push(payload.taskTypeCandybars[i]);
						}
					}
				}
				if(payload.caseTypeCandybars){
					for(var i=0;i<payload.caseTypeCandybars.length;i++){
						if(selfScope.sharedService.workStreamHiddenTypes.hiddenCaseTypes.indexOf(payload.caseTypeCandybars[i].candybarType.caseTypeID) >-1){
							selfScope.caseTypesHiddenList.push(payload.caseTypeCandybars[i]);
						}else{
							selfScope.caseTypesShownList.push(payload.caseTypeCandybars[i]);
						}
					}
					
				}
				
    			element.find('#workstream-type-selections').modal({
					backdrop : true,
					keyboard : true,
					show : true
       			});
        			
    			element.find("#apply-workstream-type-selections").unbind("click").click(function(){		
					var taskTypesColumnSelections = new Array();
					var processTypesColumnSelections = new Array();
					var caseTypesColumnSelections = new Array();
					
					var businessDataColumnSelections = new Array();
					element.find(":checkbox:not(:checked)").each(function(){
							if(jQuery(this).attr("elementval")){
								if(jQuery(this).closest(".list-group-item").attr("source") == CANDYBARTYPE_CONSTANTS.PROCESSTYPE){
									processTypesColumnSelections.push(jQuery(this).attr("elementval"));
								}else if(jQuery(this).closest(".list-group-item").attr("source") == CANDYBARTYPE_CONSTANTS.TASKTYPE){
									taskTypesColumnSelections.push(jQuery(this).attr("elementval"));
								}else if(jQuery(this).closest(".list-group-item").attr("source") == CANDYBARTYPE_CONSTANTS.CASETYPE){
									caseTypesColumnSelections.push(jQuery(this).attr("elementval"));
								}
								
							}
					});
					
					selfScope.sharedService.workStreamHiddenTypes.hiddenProcessTypes = processTypesColumnSelections;
					selfScope.sharedService.workStreamHiddenTypes.hiddenTaskTypes = taskTypesColumnSelections;
					selfScope.sharedService.workStreamHiddenTypes.hiddenCaseTypes = caseTypesColumnSelections;
					
					selfScope.sharedService.userPreferences.workStreamHiddenTypes = JSON.stringify(selfScope.sharedService.workStreamHiddenTypes);
					selfScope.sharedService.updatePreferences(undefined, false);
					selfScope.refreshWhnData(false);
					selfScope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.SHOW_HIDE_CANDYBAR_NOTIFICATION);
					function unique(list) {
						  var result = [];
						  jQuery.each(list, function(i, e) {
						    if (jQuery.inArray(e, result) == -1) result.push(e);
						  });
						  return result;
						}
					
				});
    			
    			element.find("#workstream-type-select-all").unbind("click").click(function(){
    				jQuery(this).closest(".list-group").find(".list-group-item input").each(function(){
    					jQuery(this).prop("checked",true);
    				});
    			});
    			
    			element.find("#workstream-type-deselect-all").unbind("click").click(function(){
    				jQuery(this).closest(".list-group").find(".list-group-item input").each(function(){
    					jQuery(this).prop("checked",false);
    				});
    			});
        	});
        }
    };
}]);
