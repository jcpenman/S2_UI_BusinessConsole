// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var PeoplePickerService = Classes.extend({
	
	PEOPLE_PICKER_TYPE_CONSTANT : {
			  "ASSIGN_TO" 	: "ASSIGN_TO",
			  "ACCEPT_FOR"	: "ACCEPT_FOR",
			  "DELEGATE"	: "DELEGATE",
			  "CALLBACK"	: "CALLBACK"
	},
	
	PEOPLE_PICKER_CONSTANTS : {
			"SELECTION_TYPE_MULTIPLE":"multiselect",
	},
	
	PEOPLE_PICKER_DEFAULT_TEMPLATE : "/socialBPMCommon/pages/base/peoplePickerDefaultPartials.html",
	
	callBack : new Object(),
	
	callBackPayload : new Object(),
	
	peoplePickerModalInstance : new Object(),
	
	varArgs : new Object(),
	
	cachedQuery : new Object(),
	
	launchBCPeoplePicker : function(templateURL,taskIdList,peoplePickerType,controllerScope,source,callBack,callBackPayload,varArgs){
		
		this.varArgs = varArgs;
		if(peoplePickerType == this.PEOPLE_PICKER_TYPE_CONSTANT.CALLBACK ||
				peoplePickerType == "SCHEDULE_DELEGATE"){
			this.callBack = callBack;
			this.callBackPayload = callBackPayload;
			controllerScope.peoplePickerSource = peoplePickerType;
			this.peoplePickerModalInstance = this.$uibModal.open({
	            scope: controllerScope,
	            templateUrl: templateURL,
	            backdrop: 'static',
	            size: 'lg'
	         });
			
		}else{
			if((source!="TLM_SEARCH")&&(!taskIdList || typeof taskIdList == undefined || taskIdList.length == 0)){
				var message = "";
				
				if(peoplePickerType == this.PEOPLE_PICKER_TYPE_CONSTANT.ASSIGN_TO){
					message = MessageConstants.SELECT_TASK_ASSIGN;
				}else if(peoplePickerType == this.PEOPLE_PICKER_TYPE_CONSTANT.ACCEPT_FOR){
					message = MessageConstants.SELECT_TASK_ACCEPTFOR;
				}else if(peoplePickerType == this.PEOPLE_PICKER_TYPE_CONSTANT.DELEGATE){
					message = MessageConstants.SELECT_TASK_DELEGATE;
				}
				
				this.eventBus.fireEvent(NotificationConstants.ERROR, message);
				return;
			}else{
				 controllerScope.peoplePickerSource = peoplePickerType;
		 		 this.peoplePickerModalInstance = this.$uibModal.open({
		            scope: controllerScope,
		            templateUrl: templateURL,
		            backdrop: 'static',
		            size: 'lg'
		         });
		 		 controllerScope.selectedTaskIDList = taskIdList;
			}
		}
		
		this.peoplePickerModalInstance.peoplePickerLaunchType = peoplePickerType;
		 
 	},
 		
 	closePeoplePicker : function(){
 		if(this.peoplePickerModalInstance){
 			this.peoplePickerModalInstance.close();
 		}
 		this.cachedQuery= {};
 	},
 	
 	applyPeoplePickerCallback : function(payload){
 		
 		var list = [];
 		jQuery(".selected-search-result-holder input").each(function(){
			list.push(jQuery(this).attr("value"));
		});
 		
 		if(list.length == 0){
 			list.push("");
 		}
 		
 		if(this.callBack){
 			this.callBack(list,this.callBackPayload);
 		}
 		this.closePeoplePicker();
 	},
 		
 		
	applyPeoplePickerAssignToSelection : function(selectedTaskIDList,varArgs){
		var peoplePickerService = this;
   		var list = [];
   		var _selectedTaskIDList = selectedTaskIDList;
   		var _varArgs = varArgs;
   			
		jQuery(".selected-search-result-holder input").each(function(){
			list.push(jQuery(this).attr("value"));
		});
		
		var successMessage = MessageConstants.TASK_ACTION_ASSIGNED_TO;
		
		if(list.length ==0){
			list.push("");
			successMessage = MessageConstants.TASK_ACTION_UNASSIGNED;
		}
		
		var jsonData = {
				"taskids": _selectedTaskIDList,
				 "assignedToList": list					
		};
		
		successMessage = successMessage.replace("{0}",_selectedTaskIDList).replace("{1}",list);	
		
		peoplePickerService.restClient.invoke(REST_URLS.TASK_ASSIGNTO, function(response,status, headers, config,$scope) {
				if(response && response.payLoad.toLowerCase() == RESPONSE_STATUS.OK){
					peoplePickerService.eventBus.fireEvent(NotificationConstants.SUCCESS,successMessage);
				}
				
				/**
				 * Listen for this event for wiring
				 */
				var payload = {};
				payload.taskId = _selectedTaskIDList;
				payload.varArgs = _varArgs;
				peoplePickerService.eventBus.fireEvent(EventConstants.TASK_ASSIGN_TO_USER,payload);
				if(payload.varArgs && payload.varArgs.taskTypeId && payload.varArgs.source && payload.varArgs.uuid )
				{
					peoplePickerService.eventBus.fireEvent(EventConstants.REFRESH_LIST_TLM+'_'+payload.varArgs.uuid, payload.varArgs);
				}				
				else if(payload.varArgs && payload.varArgs.taskTypeId && payload.varArgs.source){
					peoplePickerService.eventBus.fireEvent(EventConstants.LOAD_TASK_INSTANCES, payload.varArgs.taskTypeId,payload.varArgs.source);
				}
					
			}, function(response,status, headers, config,$scope) {
				peoplePickerService.eventBus.fireEvent(NotificationConstants.ERROR, {"message":response});
			},null,jsonData);
		    peoplePickerService.closePeoplePicker();
   	 },
   	 
   	applyPeoplePickerAcceptForSelection : function(selectedTaskIDList,varArgs){
   		var peoplePickerService = this;
   		var list = [];
   		var _selectedTaskIDList = selectedTaskIDList;
   		var _varArgs = varArgs;
   		
   		jQuery(".selected-search-result-holder input").each(function(){
			list.push(jQuery(this).attr("value"));
		});
   		
   		var successMessage = MessageConstants.TASK_ACTION_ACCEPTED_FOR;
   		
   		if(list.length ==0){
			list.push("");
			successMessage = MessageConstants.TASK_ACTION_UNACCEPTED;
		}
   		
   		var jsonData = {
				"taskids": _selectedTaskIDList,
				 "acceptForList": list					
		};
   		
   		
		successMessage = successMessage.replace("{0}",_selectedTaskIDList).replace("{1}",list);
   		
		peoplePickerService.restClient.invoke(REST_URLS.TASK_ACCEPTFOR, function(response,status, headers, config,$scope) {
			if(response && response.payLoad.toLowerCase() == RESPONSE_STATUS.OK){
				peoplePickerService.eventBus.fireEvent(NotificationConstants.SUCCESS,successMessage);
			}
			/**
			 * Listen for this event for wiring
			 */
			var payload = {};
			payload.taskId = _selectedTaskIDList;
			payload.varArgs = _varArgs;
			peoplePickerService.eventBus.fireEvent(EventConstants.ACCEPT_FOR_TASK_SUCCESSFUL, payload);
			if(payload.varArgs && payload.varArgs.taskTypeId && payload.varArgs.source && payload.varArgs.uuid )
			{
				peoplePickerService.eventBus.fireEvent(EventConstants.REFRESH_LIST_TLM+'_'+payload.varArgs.uuid, payload.varArgs);
			}
			else if(payload.varArgs && payload.varArgs.taskTypeId && payload.varArgs.source){
				peoplePickerService.eventBus.fireEvent(EventConstants.LOAD_TASK_INSTANCES, payload.varArgs.taskTypeId,payload.varArgs.source);
			}
			
		}, function(response,status, headers, config,$scope) {
			peoplePickerService.eventBus.fireEvent(NotificationConstants.ERROR,{"message":response});
		},null,jsonData);
		
		
		peoplePickerService.closePeoplePicker();
   	},
   	
   	applyPeoplePickerDelegateSelection : function(selectedTaskIDList,varArgs){
   		var peoplePickerService = this;
   		var list = [];
   		var _selectedTaskIDList = selectedTaskIDList;
   		var _varArgs = varArgs;
   		
   		jQuery(".selected-search-result-holder input").each(function(){
			list.push(jQuery(this).attr("value"));
		});
   		
   		if(list.length > 1){
   			peoplePickerService.eventBus.fireEvent(NotificationConstants.ERROR,MessageConstants.SELECT_ONE_USER_TO_DELEGATE_ERROR_MESSAGE);
			return;
		}else if(list.length >0 && list[0].length >1){
			list = list[0];
		}else{
			peoplePickerService.eventBus.fireEvent(NotificationConstants.ERROR,MessageConstants.SELECT_USER_TO_DELEGATE_ERROR_MESSAGE)
			return;
		}
		// fix for SBP-3873: user delegate action not woking for multiple selections
		var taskIDList = this.utilService.getType(_selectedTaskIDList) === 'ARRAY' ? _selectedTaskIDList : [_selectedTaskIDList];	// default comes as string
		for (var i = 0; i < taskIDList.length; i++) {
			this.delegateTaskToUser(taskIDList[i], list, varArgs);
		}
   		peoplePickerService.closePeoplePicker();
	   },
	   
	   delegateTaskToUser : function(selectedTaskID, targetUserIDLIST, varArgs) {
		var peoplePickerService = this;
		var _varArgs = varArgs;
		var jsonData = {
			"taskIDs": selectedTaskID,	// fix for SBP-3873: backend expects string, string array is not supported
			"sourceUserID":[peoplePickerService.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CUURENT_USER_ID)],
			"targetUserID": targetUserIDLIST					
		};
		
		//SBP-2844: Delegate from & to can't be same user
		var sourceUserIdArray = jsonData.sourceUserID;
		var isFromAndToDelegateUserSame = false;
		for(i=0;i<sourceUserIdArray.length;i++)
		{
			if(sourceUserIdArray[i].toLowerCase() === jsonData.targetUserID)
				{
				isFromAndToDelegateUserSame = true;
				break;
				}
			
		}
		
		if(isFromAndToDelegateUserSame)
			{
			peoplePickerService.eventBus.fireEvent(NotificationConstants.ERROR,MessageConstants.SELECT_DIFFERENT_USER_TO_DELEGATE_ERROR_MESSAGE);
			return;
			}
		
		peoplePickerService.restClient.invoke(REST_URLS.TASK_DELEGATE, function(response,status, headers, config,$scope) {
			
			var responseJSON = JSON.parse(response.message);
			var successMessage = responseJSON.Success;
			var failureMessage = responseJSON.Failure;
			
			for(var i=0;i<successMessage.length;i++)
				peoplePickerService.eventBus.fireEvent(NotificationConstants.SUCCESS,successMessage[i]);
			for(var i=0;i<failureMessage.length;i++)
				peoplePickerService.eventBus.fireEvent(NotificationConstants.ERROR,{"message":failureMessage[i]});
			
			var payload = {};
			payload.taskId = selectedTaskID;
			payload.targetUserID = targetUserIDLIST;
			payload.responseJSON = responseJSON;
			payload.varArgs = _varArgs;
			
			/**
			 * Listen for this event for wiring
			 */
			peoplePickerService.eventBus.fireEvent(EventConstants.BASIC_DELEGATE_SUCCESSFUL,payload);
			if(payload.varArgs && payload.varArgs.taskTypeId && payload.varArgs.source && payload.varArgs.uuid )
			{
				peoplePickerService.eventBus.fireEvent(EventConstants.REFRESH_LIST_TLM+'_'+payload.varArgs.uuid, payload.varArgs);
			}
			else if(payload.varArgs && payload.varArgs.taskTypeId && payload.varArgs.source)
				{
				peoplePickerService.eventBus.fireEvent(EventConstants.LOAD_TASK_INSTANCES, payload.varArgs.taskTypeId,payload.varArgs.source);
				}

		}, function(response,status, headers, config,$scope) {
			peoplePickerService.eventBus.fireEvent(NotificationConstants.ERROR, {"message":response});
		},null,jsonData);
	   }
   	 
});

/**
 * PeoplePicker Service Provider
 * 
 */

(function() {

	var PeoplePickerServiceProvider = Classes.extend({

		instance : new PeoplePickerService(),
		
		/**
    	 * Initialize and configure Gadget Service
    	 * @return GadgettService
     	*/ 
		$get : ['RestServiceProvider','EventBus','UtilService','SharedService','RootService','$log','$uibModal',function(restClient,eventBus,utilService,sharedService,rootService,$log,$uibModal) {
			this.instance.restClient = restClient;
			this.instance.eventBus = eventBus;
			this.instance.utilService = utilService;
			this.instance.sharedService = sharedService;
			this.instance.rootService = rootService;
			this.instance.$log = $log;
			this.instance.$uibModal = $uibModal;
			this.instance.logger = this.instance.$log.getInstance("PeoplePickerService", this.instance.sharedService.getLogLevel()); 
			return this.instance;
		} ]
	});

	angular.module('BC.PeoplePickerService', []).provider('PeoplePickerService',
			PeoplePickerServiceProvider);
}());
