
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var ListManagementUtilService = Classes.extend({
	
	invokeLMTaskAction : function(scope,taskId,action,subAction,actionSuccessCallbackListManagement) {
		
		var _actionSuccessCallbackListManagement = actionSuccessCallbackListManagement;
		if(!taskId || typeof taskId == undefined || taskId.length == 0){
			var alertMessage=MessageConstants.SELECT_TASK_FOR_ACTION.replace("{0}",action);			
			scope.partialsLoaderService.launchAlertBox(alertMessage);
			return;
		}
		
		var finalStatus ="";
		var restUrl="";
		
		
		var parameters = {};
		var pathParams = {};
		var dialogMessage="";
		var successMessage="";
		
		scope.selectedTLMAction=action;
		if(action=='suspend'){
			dialogMessage =MessageConstants.SUSPEND_TASK_ACTION_MSG;
			successMessage = MessageConstants.TASK_ACTION_SUSPENDED;
			parameters={"taskids":taskId};
			finalStatus='suspended';
			restUrl=REST_URLS.TASK_ACTION_SUSPEND;
		}else if(action=='resume'){
			dialogMessage = MessageConstants.RESUME_TASK_ACTION_MSG;
			successMessage = MessageConstants.TASK_ACTION_RESUMED;
			parameters={"taskids":taskId};
			finalStatus='active';
			restUrl=REST_URLS.TASK_ACTION_RESUME;
		}
		else if(action=="setStatus"){
			
		if(subAction=="active"){
			dialogMessage=MessageConstants.SET_STATUS_ACTIVE_TASK_ACTION_MSG;
			successMessage = MessageConstants.TASK_ACTION_ACTIVE;
		}else if(subAction=="suspended"){
			dialogMessage=MessageConstants.SET_STATUS_SUSPEND_TASK_ACTION_MSG;
			successMessage = MessageConstants.TASK_ACTION_SUSPENDED;
			}
		else if(subAction=="completed"){
			dialogMessage=MessageConstants.SET_STATUS_COMPLETED_TASK_ACTION_MSG;
			successMessage = MessageConstants.TASK_ACTION_COMPLETED;
			}
		else if(subAction=="cancelled"){
			dialogMessage=MessageConstants.SET_STATUS_CANCELLED_TASK_ACTION_MSG;
			successMessage = MessageConstants.TASK_ACTION_CANCELLED;
		}
		else if(subAction=="expired"){
			dialogMessage=MessageConstants.SET_STATUS_EXPIRED_TASK_ACTION_MSG;
			successMessage = MessageConstants.TASK_ACTION_EXPIRED;
		}
		else if(subAction=="error"){
			dialogMessage=MessageConstants.SET_STATUS_ERROR_TASK_ACTION_MSG;
			successMessage = MessageConstants.TASK_ACTION_ERROR;
		}
		finalStatus=subAction;
			restUrl=REST_URLS.TASK_ACTION_SETSTATUS;
			parameters={
					"taskids":taskId,
					"status":finalStatus
			};
			parameters["status"]=finalStatus;
		}
		else if(action=="delete"){
			if(scope.source == CLMSourceConstants.CLM_CASETYPE || scope.source == CLMSourceConstants.KL_CASETYPE){
				dialogMessage = MessageConstants.DELETE_CASE_ACTION_MSG;
				successMessage = MessageConstants.CASE_ACTION_DELETE;
				restUrl = REST_URLS.CASE_INSTANCE_DELETE;
				pathParams = scope.caseTypeId + "/" + taskId;
				
			}else{
				dialogMessage=MessageConstants.DELETE_TASK_ACTION_MSG;
				successMessage = MessageConstants.TASK_ACTION_DELETE;
				restUrl=REST_URLS.TASK_ACTION_DELETE;
				parameters={
					"taskids":taskId
				};
			}
			
		}
		else if(action=="resubmit"){
			dialogMessage=MessageConstants.RESUBMIT_TASK_ACTION_MSG;
			successMessage = MessageConstants.TASK_ACTION_RESUBMIT;
			finalStatus="resubmitted";
			restUrl=REST_URLS.TASK_ACTION_RESUBMIT;
			parameters={
					"taskids":taskId
			};
		}else if(action=="removeDelegate"){
			dialogMessage=MessageConstants.REMOVE_DELEGATION;
			successMessage = MessageConstants.TASK_ACTION_REMOVE_DELEGATE;
			finalStatus = "delegation removed";
			restUrl = REST_URLS.TASK_DELEGATE_REMOVE;
			parameters={
					"taskIDs":taskId.toString(),
					"sourceUserID":scope.currentUser
			};
		}

			if(!scope.$$phase && !scope.$root.$$phase) {
	 			scope.$digest();
	 		}
			
			scope.partialsLoaderService.launchConfirmDialog(dialogMessage,function(){
				scope.gadgetService.listManagementUtilService.executeLMTaskAction(scope,parameters,restUrl,taskId,action,finalStatus,_actionSuccessCallbackListManagement,successMessage, pathParams);
			});

	},
	
	
	actionSuccessCallbackListManagement : function(scope,taskId,action,finalStatus){
		var treeObject=[];
		var data;
		
			if(action == "removeDelegate"){
				var payload ={};
				payload.taskId = taskId;
				scope.eventBus.fireEvent(EventConstants.TASK_REMOVE_DELEGATION_SUCCESSFUL,payload);
				if(scope.source==TLMSourceConstants.TLM_INBOX){
					scope.getTaskListForInbox(scope,scope.inboxId,scope.dbId,scope.lmService.tlmPaginationCache[TLMSourceConstants.TLM_INBOX].pageNumber, 
							scope.lmService.tlmPaginationCache[TLMSourceConstants.TLM_INBOX].pageSize);
				}else if(scope.source == TLMSourceConstants.TLM_PROCESS_INSTANCES){ 
					invokeRESTForProcessInstance(scope.restClient, scope, scope.selectedProcessInstanceID,scope.selectedPLMIndex);
				}else if(scope.source == TLMSourceConstants.KL_TASKTYPE){
					scope.loadKeyLinksModalData(scope.config.params.typeId,scope.keyLinkSavedSearchId,scope.source,scope.lmService.tlmPaginationCache[scope.source].pageNumber,scope.lmService.tlmPaginationCache[scope.source].pageSize);
				}
				else if(typeof scope.getTaskList!=undefined){
					if(typeof scope.lmService!="undefined" && typeof scope.lmService.getTLMSearchQuery(scope.config.params.typeId,scope.source) != "undefined"){
						executeSearchQueryOnTLM(scope, scope.source);
					}else{				
						/*scope.getTaskList(scope.config.params.typeId,0,scope.lmService.tlmPaginationCache[scope.source].pageNumber,
								scope.lmService.tlmPaginationCache[scope.source].pageSize,scope.source);*/
						if(scope.getTableData){
							scope.getTableData(scope.config.params);
						}
					}
				}
				return;
			}
		

			if(typeof scope.updatedGridRows !="undefined" && scope.updatedGridRows != null){
				scope.originalGridRows = scope.updatedGridRows;
				scope.updatedGridRows = null;
			}else if(typeof scope.lmService!="undefined" && typeof scope.lmService.getOriginalTaskGridRows() != "undefined"){
				if(typeof scope.inboxName !="undefined" || scope.source == TLMSourceConstants.TLM_INBOX){
					scope.eventBus.fireEvent(EventConstants.LOAD_TASK_INSTANCES + '_' +scope.uuid);
				}else{
					scope.originalGridRows = scope.lmService.getOriginalTaskGridRows();
				}
			}
			
			
			
			if( Object.prototype.toString.call( taskId ) === '[object Array]') {
			    taskId.each(function(task){
			    		if(action=='delete'){
			    			treeObject = scope.gadgetService.listManagementUtilService.modifyTreegridRowListManagement(scope.lmService.getCachedGridRows(scope.source, scope.config.params.typeId),task,'delete','',scope);
				   		 	scope.totalRecords-=1;
					   	}else{
					   	     treeObject = scope.gadgetService.listManagementUtilService.modifyTreegridRowListManagement(scope.lmService.getCachedGridRows(scope.source, scope.config.params.typeId),task,'status',finalStatus, scope);
					   	     
					   	}
			    });
			} else{
					var id = scope.config.params.typeId;
					if(action=='delete'){
			   		 	treeObject = scope.gadgetService.listManagementUtilService.modifyTreegridRowListManagement(scope.lmService.getCachedGridRows(scope.source, id),taskId,'delete','',scope);
			   		 	scope.totalRecords-=1;
			   		 
				   	}else{
				   	     treeObject = scope.gadgetService.listManagementUtilService.modifyTreegridRowListManagement(scope.lmService.getCachedGridRows(scope.source, id),taskId,'status',finalStatus,scope);
				   			
				   	}
			}
			
			if(action=='delete'){
				scope.eventBus.fireEvent(EventConstants.UPDATE_ACTIVITYSTREAM);
				
				if(scope && scope.gridObject){
					scope.gridObject.setSelectedRows(-1); // resetting selection if the object present
				}
			}
			
			scope.gadgetService.listManagementUtilService.updateGridAndFireEventsListManagement(scope, treeObject, taskId);
			
		/*if(typeof scope.lmService!="undefined" && typeof scope.lmService.getTLMSearchQuery(scope.config.params.typeId, scope.source) != "undefined"){
			executeSearchQueryOnTLM(scope, scope.source);		
		}*/
		
	},
	
	executeSearchQueryOnTLM : function(scope, source){
		console.info("TaskUtil:CORE\t"+LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","executeSearchQueryOnTLM"+",\tParams: source"+source));
		var searchQuery = scope.tlmService.getTLMSearchQuery(scope.selectedTaskTypeId,source);
		var query = jQuery.parseJSON(searchQuery);
		query.pageNum=scope.tlmService.tlmPaginationCache[source].pageNumber;
		query.pageSize=scope.tlmService.tlmPaginationCache[source].pageSize;
		var searchQueryJson = JSON.stringify(query);
		invokeRESTForTaskList(scope.restClient,scope,searchQueryJson,null,source,true);
		console.info("TaskUtil:CORE\t"+LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","executeSearchQueryOnTLM"));
	},
	
	modifyTreegridRowListManagement : function(treeObject,taskId,columnType, value,scope){
		for (var i in treeObject) {
			if (taskId == treeObject[i].id) {
				if(columnType=='status'){
					treeObject[i].status=value;
				}
				if(columnType=='assignedToList'){
					treeObject[i].assignedToList=value;
				}
				if(columnType=='lastAcceptedBy'){
					treeObject[i].lastAcceptedBy=value;
				}
				
				if(columnType=='delete'){
					//Reduce the count from parent
					var parentTaskId=treeObject[i].m_parentTaskID;
					for(var j in treeObject){
						if (parentTaskId == treeObject[j].id) {
							treeObject[j].childTaskCount--;
							break;
						}
					}
					treeObject.splice(i,1);
					break;
				}
			}
		}
		
		var childrenNodes = scope.gadgetService.listManagementUtilService.getChildrenNodes(treeObject,taskId,scope.gadgetService.listManagementUtilService);
		
		for(var i=0;i<childrenNodes.length;i++){
			var indexOf=treeObject.indexOf(childrenNodes[i]);
			if(indexOf > -1){
				treeObject.splice(indexOf,1);
			}
		}
		
		scope.lmService.addCachedGridRows(scope.source,treeObject,scope.config.params.typeId);
		
		return treeObject;
	},
	
	getChildrenNodes : function(nodes,parentId,currentContext){
		var allChildrenNodes = [];
		
		if(!nodes){
			return allChildrenNodes;
		}
		
		var childNodes = nodes.filter(function(e){
			if(e.m_parentTaskID == parentId){
				return e;
			}
		});
		
		if(childNodes.length>0){
			allChildrenNodes = allChildrenNodes.concat(childNodes);
		}
		
		for(var i =0; i<childNodes.length;i++){
			var childrenNodes= currentContext.getChildrenNodes(nodes,childNodes[i].id);
			if(childrenNodes.length >0){
				allChildrenNodes = allChildrenNodes.concat(childrenNodes);
			}
		}
		
		return allChildrenNodes;
		
	},
	
	executeLMTaskAction : function(scope,parameters,restUrl,taskId,action,finalStatus,successCallback,successMessage, pathParams){
		 scope.restClient.invoke(restUrl,function(response, status, headers,config, $scope) {
				successMessage = successMessage.replace("{0}", taskId);
				$scope.eventBus.fireEvent(NotificationConstants.SUCCESS,successMessage);
				/*if(action == "removeDelegate"){
					$scope.eventBus.fireEvent(NotificationConstants.SUCCESS,response);
				}*/
				if(['delete'].indexOf(action)>=0)
				$scope.eventBus.fireEvent(EventConstants.REFRESH_TASK_DRAWER_COUNT);
				
				// whoever wants to update the task details data, listen for this event.
				$scope.eventBus.fireEvent(EventConstants.TASK_ACTION_SUCCESS,response);
				successCallback(scope,taskId,action,finalStatus);
		},function(response, status, headers,config, $scope) {	
				scope.partialsLoaderService.launchAlertBox(response);
		}, "",parameters, scope, pathParams);
	},
	
	updateGridAndFireEventsListManagement : function(scope, treeObject, taskId){
		if(scope.gridObject){
			var selectedRows = scope.gridObject.getSelectionModel().getSelectedRows();
			scope.selectedRows = selectedRows;			
		}	
		
		scope.taskGridRows= JSON.stringify(treeObject);
		scope.selectedTaskId=taskId;
		scope.plmTreeGridRows =scope.taskGridRows;
		var data = scope.taskGridRows;	
		
		if(typeof scope.source=="undefined" || scope.source==TLMSourceConstants.TLM_TASKTYPE){
			var parsedData = typeof data == 'undefined'?'':JSON.parse(data);
			scope.eventBus.fireEvent(EventConstants.REFRESH_TLM+"_"+ scope.uuid,parsedData,scope,scope.config.params.typeId);
		}
		
		if(typeof scope.source!="undefined" && scope.source==TLMSourceConstants.TLM_PROCESSTYPE){
			scope.eventBus.fireEvent(EventConstants.TLM_EVENT_LOAD_PROCESS_TASKS_TLM,data,scope,scope.config.params.typeId);
		}
		
		if(typeof scope.source!="undefined" && scope.source==TLMSourceConstants.TLM_INBOX){
			scope.eventBus.fireEvent(EventConstants.TLM_EVENT_LOAD_INBOX_TASK_LIST,data,scope);
		}
		
		if(typeof scope.source!="undefined" && scope.source == TLMSourceConstants.KL_TASKTYPE){			
			scope.eventBus.fireEvent(EventConstants.KL_EVENT_LOAD_TASKS,data,scope);
		}
		
		if(typeof scope.source!="undefined" && scope.source == TLMSourceConstants.TLM_TASKTYPE_EXPANDED){			
			scope.eventBus.fireEvent(EventConstants.TLM_EVENT_LOAD_TASKS_EXPANDED_TLM,data,scope);
			scope.eventBus.fireEvent(EventConstants.REFRESH_TLM,data,scope,scope.config.params.typeId);
		}
		
		if(typeof scope.source!="undefined" && scope.source == TLMSourceConstants.TLM_PROCESS_INSTANCES){			
			scope.eventBus.fireEvent(EventConstants.TLM_EVENT_LOAD_PROCESS_INSTANCES,data,scope);
		}
		
		if(typeof scope.source!="undefined" && scope.source == CLMSourceConstants.CLM_CASETYPE){			
			scope.eventBus.fireEvent(EventConstants.REFRESH_CLM,data,scope,scope.config.params.typeId);
		}
	},
	
	
	
	
		
});


/**
 * ListManagemetUtilService Provider 
 * 
 * */
(function (){

	var ListManagementUtilServiceProvider = Classes.extend({

		instance: new ListManagementUtilService(),
		/**
    	 * Initialize and configure List Management Util Service
    	 * @return ListManagementUtilService
     	*/ 
		$get:['RestServiceProvider','EventBus','SharedService','$log',function(restClient,eventBus,SharedService,$log){
			this.instance.restClient = restClient;
			this.instance.eventBus = eventBus;
			this.instance.$log = $log;
			this.instance.sharedService = SharedService;
			this.instance.logger = this.instance.$log.getInstance("ListManagementUtilService", this.instance.sharedService.getLogLevel()); 
			return this.instance;
		}]
	});

	angular.module('BC.ListManagementUtilService', []).provider('ListManagementUtilService',
			ListManagementUtilServiceProvider);
}());