// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
* taskDetailsHeader
* 
* This function provides an AngularJS Controller for the gadget. It should contain the business logic to control the flow of the data in the gadget. 
* Refer to https://docs.angularjs.org/guide/controller
*/
     var taskDetailsHeader_0EC66CEB_FFD7_1033_AE9E_1_Controller = BaseController.extend({
       
       /** Constructor function to handle the initialization of the controller. 
       */
       init : function($scope, restClient,eventBus,$log,config,PermissionService, GadgetService,ListManagementService,RootService,
    		   LocalizationService,SharedService,$uibModal,PeoplePickerService,UtilService,PartialsLoaderService) {
	       try{
	    	   
	    	   	  if(config && config.params && config.params.uuid){
	    	    	  $scope.uuid = config.params.uuid;
	    	      }else {
	    	    	  $scope.uuid = RootService.generateUUID();
	    	      }
	    	   
	              /*
	              * Initialize the BaseController with the $scope, eventBus and restClient object 
	              */
	              this._super($scope,eventBus,restClient);
	              this.$scope.restClient = restClient;
	              this.$scope.eventBus = eventBus;
	              
	    		  //Initialize config params
	    		  if(!config.params)
	    			  config.params = {};
	    		  
		      		$scope.$log = $log;
		      		$scope.sharedService = SharedService;
		      		this.$scope.instance = "taskDetailsHeader_0EC66CEB_FFD7_1033_AE9E_1_Controller";
		      		$scope.logger = $scope.$log.getInstance(this.$scope.instance, $scope.sharedService.getLogLevel());
		      		$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
	    		  
	    		  //angular.extend(config.params,$routeParams);
	    		  $scope.config=config;
	    		  $scope.gadgetService = GadgetService;
	    		  $scope.partialsLoaderService = PartialsLoaderService;
	    		  $scope.$uibModal = $uibModal;
	    		  $scope.lmService = ListManagementService;
	    		  $scope.permissionService = PermissionService;
	    		  $scope.utilService = UtilService;
	    		  $scope.rootService = RootService;
	    		  $scope.taskDetails = {};
	    		  $scope.gadgetErrorMessage = MessageConstants.GADGET_CONFIGURATION_EMPTY_MESSAGE;
	    		
	    		  $scope.peoplePickerService = PeoplePickerService;
	    		  $scope.peoplePickerTemplateURL = "/bcgadgetstask/gadgets/taskDetailsHeader/views/peoplePickerPartials.html";
	    		  $scope.PEOPLE_PICKER_SOURCE_CONSTANT = {
	    				  "ASSIGN_TO" 	: "ASSIGN_TO",
	    				  "ACCEPT_FOR"	: "ACCEPT_FOR",
	    				  "DELEGATE"	: "DELEGATE"
	    		  };
	    		
	    		  if($scope.validateConfig(config)){
	    		  	  $scope.getPreferences();
	    		  }
	    		  
	    		  this.$scope.$on("localizeResourcesUpdated", function(event,object){
	    			  $scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED + "localizeResourcesUpdated");
		    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
		    		});
		    		
		    		if(LocalizationService.dictionary){
		    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
		    		}
	              /* Initialize scope functions here, if required.
	              */
	              //this.$scope.restInvocation();
	
		    		$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
	              
          }
          catch(exception){
             console.error("Gadget Exception in init block of taskDetailsHeader_0EC66CEB_FFD7_1033_AE9E_1_Controller: "+exception);
          }
              
       },
       
       defineListeners:function(){
	   		this._super();
			this.eventBus.addEventListener(EventConstants.LOAD_TASK_HEADER_DETAILS,this._handleEvents.bind(this));
			this.eventBus.addEventListener(EventConstants.TASK_TYPE_PERMISSION_LOADED + '_' + this.$scope.uuid,this._handleEvents.bind(this));
			this.eventBus.addEventListener(EventConstants.TASK_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
       },
       
       destroy : function(event) {
     	    this.eventBus.removeEventListener(EventConstants.TASK_TYPE_PERMISSION_LOADED + '_' + this.$scope.uuid,this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.LOAD_TASK_HEADER_DETAILS,this._handleEvents.bind(this));
			this.eventBus.removeEventListener(EventConstants.TASK_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
       },
       
       _handleEvents:function(eventType,payload,context){
	   		var _this = this;
			switch(eventType){
			case EventConstants.LOAD_TASK_HEADER_DETAILS:
				_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.LOAD_TASK_HEADER_DETAILS));
				_this.$scope.gadgetService.initTaskDetailsChildCount(_this.$scope);
				_this.$scope.getTaskDetailByTaskId(_this.$scope.config.params.taskId);
				break;
			case EventConstants.TASK_TYPE_PERMISSION_LOADED + '_' + _this.$scope.uuid:
				_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.TASK_TYPE_PERMISSION_LOADED));
				if(context == 'TASK_DETAILS_HEADER'){
					_this.$scope.permission = _this.$scope.permissionService.getTaskTypePermissions(payload);
					_this.$scope.resolvePermissionsForTaskActions();
				}
				break;
			case EventConstants.TASK_DETAILS_DASHBOARD_LOADED:
				_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.TASK_DETAILS_DASHBOARD_LOADED));
				_this.$scope.config.params.taskId = payload.instanceId;
				_this.eventBus.addEventListener(EventConstants.TASK_TYPE_PERMISSION_LOADED + '_' + _this.$scope.uuid,this._handleEvents.bind(this));
				_this.$scope.getPreferences();
				break;
			}
       },
       
       defineScope : function() {
		       try{
			   		var _this = this;
					
					this.$scope.validateConfig = function(config){
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "config.params.taskId").replace("{1}",config.params.taskId));
						
						_this.$scope.selectedTaskId = config.params.taskId;
						
						if(Object.keys(_this.$scope.permissionService.globalPermissions).length ==0){
							_this.$scope.permissionService.initializeGlobalPermissions();
						}
						
						if(isEmptyValue(config.params.taskId)){
							_this.$scope.isGadgetLoadingError = true;
							return false;
						}else{
							_this.$scope.isGadgetLoadingError = false;
							return true;
						}
					};
					
					this.$scope.setPriority = function(priority) {		
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "setPriority"));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "priority").replace("{1}",priority));
						
						_this.$scope.taskDetails.oldPriority = _this.$scope.taskDetails.priority;
						_this.$scope.taskDetails.priority = priority;
						_this.$scope.taskDetails.priorityName = _this.$scope.gadgetService.getPriorityName(priority);
						_this.$scope.taskDetails.priorityColor = _this.$scope.gadgetService.getPriorityColor(_this.$scope.taskDetails.priorityName);
					};
					
					this.$scope.updatePriority = function(priority){
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "updatePriority"));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "priority").replace("{1}",priority));
						var jsonData = {};
						
						jsonData["priority"] = _this.$scope.taskDetails.priority;
						
						var dialogMessage = "";
						
						if(priority == PriorityConstants.NONE){
							dialogMessage = MessageConstants.UPDATE_TASK_PRIORITY_NONE;
						}else if (priority == PriorityConstants.CRITICAL){
							dialogMessage = MessageConstants.UPDATE_TASK_PRIORITY_CRITICAL;
						}else if (priority == PriorityConstants.HIGH){
							dialogMessage = MessageConstants.UPDATE_TASK_PRIORITY_HIGH;
						}else if (priority == PriorityConstants.MEDIUM){
							dialogMessage = MessageConstants.UPDATE_TASK_PRIORITY_MEDIUM;
						}else if (priority == PriorityConstants.LOW){
							dialogMessage = MessageConstants.UPDATE_TASK_PRIORITY_LOW;
						}
						_this.$scope.partialsLoaderService.launchConfirmDialog(dialogMessage,function(){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_UPDATE_POST.url));
						 	_this.$scope.restClient.invoke(REST_URLS.TASK_UPDATE_POST, function(response,status, headers, config,scope) {
						 		_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_DETAILS.url).replace("{1}", JSON.stringify(response)));
								_this.$scope.getTaskDetailByTaskId(_this.$scope.taskDetails.id);
								_this.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.PRIORITY_UPDATED);
								_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.TASK_DETAILS_UPDATED));
								_this.eventBus.fireEvent(EventConstants.TASK_DETAILS_UPDATED, _this.$scope.taskDetails.taskType.taskTypeID);
								_this.$scope.taskDetails.oldPriority ="";
							}, function(response,status, headers, config,scope) {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_UPDATE_POST.url).replace("{1}", JSON.stringify(response)));
								_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.UNABLE_PRIORITYUPDATE,"source":_this.$scope.instance});
							}, null, jsonData, _this.$scope, _this.$scope.taskDetails.id);
						},function(){
							var priority = _this.$scope.taskDetails.oldPriority;
							_this.$scope.taskDetails.priority = priority;
							_this.$scope.taskDetails.priorityName = _this.$scope.gadgetService.getPriorityName(priority);
							_this.$scope.taskDetails.priorityColor = _this.$scope.gadgetService.getPriorityColor(_this.$scope.taskDetails.priorityName);
							//_this.$scope.$apply(); // To Refresh the changes
						});
					};
					
					this.$scope.getPreferences = function(){
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getPreferences"));
						var pathParam = [];
						pathParam.push("taskTypeDefaultId");
						var userPreferenceInput = [];
						userPreferenceInput.push({"preferenceName" : "taskTypeDefaultId","preferenceType":"sbpmPreferences"});
						userPreferenceInput.push({"preferenceName" : "peoplePickerClassicView","preferenceType":"sbpmPreferences"});
						userPreferenceInput.push({"preferenceName" : "peoplePickerPageSize","preferenceType":"sbpmPreferences"});
						userPreferenceInput.push({"preferenceName" : PREFERENCE_CONSTANTS.CUURENT_USER_ID,"preferenceType" : "sbpmPreferences"});
						
						var data = {"userPreferenceInput" : userPreferenceInput};
						_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url));
						_this.restClient.invoke(REST_URLS.GET_MULTIPLE_USER_PREFRENECES,function(response){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
							_this.$scope.sharedService.setMultipleUserPreferences(response);
							if(response && response.taskTypeDefaultId){
								if(!_this.$scope.userPreferences){
									_this.$scope.userPreferences = {};
									
								}
								_this.$scope.userPreferences.taskTypeDefaultId = response.taskTypeDefaultId[0].toString();
								_this.$scope.userPreferences.peoplePickerClassicView = response.peoplePickerClassicView[0]; 
								_this.$scope.userPreferences.peoplePickerPageSize = response.peoplePickerPageSize[0];
								_this.eventBus.fireEvent(EventConstants.LOAD_TASK_HEADER_DETAILS);
							}
							
						},function(response){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
							_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url,"source":_this.$scope.instance});
						},PARAM_CONSTANTS.EMPTY,data);
					};
					
					this.$scope.getTaskDetailByTaskId = function(taskId) {	
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTaskDetailByTaskId"));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",taskId));
						
						_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_DETAILS.url));
						_this.restClient.invoke(REST_URLS.TASK_DETAILS, function(response) {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_DETAILS.url).replace("{1}", JSON.stringify(response)));
							_this.$scope.taskDetails = response;
							if(typeof _this.$scope.taskDetails.id === "number")
								_this.$scope.taskDetails.id = _this.$scope.taskDetails.id.toString();
							var status = _this.$scope.taskDetails.status;
							_this.$scope.taskDetails.status = status.charAt(0).toUpperCase() + status.substr(1).toLowerCase();
							_this.$scope.loadSbpmTagsForTask = taskId;
							
							var taskTypeDefaultId = _this.$scope.userPreferences.taskTypeDefaultId;
							_this.$scope.defaultColumnValue =  (taskTypeDefaultId ==  TASK_ID_DISPLAY_CONSTANT.TASK_NAME &&  _this.$scope.taskDetails.name && _this.$scope.taskDetails.name.trim().length > 0) ?  _this.$scope.taskDetails.name : 
														(taskTypeDefaultId == TASK_ID_DISPLAY_CONSTANT.CUSTOM_ID && _this.$scope.taskDetails.customTaskID != undefined && _this.$scope.taskDetails.customTaskID.trim().length > 0) ?
																_this.$scope.taskDetails.customTaskID : _this.$scope.taskDetails.id;
							
							_this.$scope.eventBus = _this.eventBus;
							_this.$scope.restClient = _this.restClient;
							//_this.$scope.permissionService.initTaskTypePermission(_this.$scope,_this.$scope.taskDetails.taskTypeId,"TASK_DETAILS_HEADER");
							//TODO Load permissions asynchonously
							_this.$scope.taskDetails.priorityName = _this.$scope.gadgetService.getPriorityName(_this.$scope.taskDetails.priority);
							_this.$scope.taskDetails.priorityColor = _this.$scope.gadgetService.getPriorityColor(_this.$scope.taskDetails.priorityName);
							_this.$scope.taskDetails.expiryDate = _this.$scope.taskDetails.expireDate;
							_this.$scope.taskDetails.duration  = _this.$scope.gadgetService.parseDuration(_this.$scope.taskDetails.duration);
							_this.$scope.taskDetails.statusIconSrc = _this.$scope.gadgetService.getActionStatusIcon(status);
							_this.$scope.permissionService.initTaskTypePermission(_this.$scope,_this.$scope.taskDetails.taskTypeId,"TASK_DETAILS_HEADER");
						}, function(response,status, headers, config, scope) {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_DETAILS.url).replace("{1}", JSON.stringify(response)));
							if(response == MessageConstants.TASK_ID_NOT_FOUND){
								_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.TASK_ID_NOT_FOUND,"source":_this.$scope.instance});
								_this.$scope.gadgetErrorMessage = response;
								//_this.$scope.closetaskDetails(); 
							}else{
								_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.TASK_DETAILS.url + "/"+taskId,"source":_this.$scope.instance});
							}
							_this.$scope.isGadgetLoadingError = true;
						}, null, null, null, taskId);
					};
					
					
					this.$scope.resolvePermissionsForTaskActions = function() {
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "resolvePermissionsForTaskActions"));
						_this.$scope.suspendPermission = false;
						_this.$scope.resumePermission = false;
						_this.$scope.activePermission = false;
						_this.$scope.cancelPermission = false;
						_this.$scope.completePermission = false;
						_this.$scope.errorPermission = false;
						_this.$scope.deletePermission = false;
						_this.$scope.expiredPermission = false;
						_this.$scope.resubmitPermission = false;
						_this.$scope.delegatePermission = false;
						_this.$scope.assignPermission = false;
						_this.$scope.acceptForPermission = false;	
						_this.$scope.createCollaborationPermission = false;
						_this.$scope.createGroupTaskPermission = true;
	
						_this.$scope.setStatusPermission = true;
						_this.$scope.removeDelegatePermission = false;
						if (_this.$scope.permission["delete"]) {
							_this.$scope.deletePermission = true;
						}
						
						if(_this.$scope.permission.createcollaboration && _this.$scope.taskDetails.status != "Completed"){
							_this.$scope.createCollaborationPermission = true;
						}
						
						if(_this.$scope.taskDetails.status == "Completed"){
							_this.$scope.createGroupTaskPermission = false;
						}
						
						if(_this.$scope.taskDetails.status == 'New'){
							_this.$scope.activePermission = true;
							_this.$scope.suspendPermission = true;						
						}
						
						if(_this.$scope.taskDetails.status == "Cancelled" || _this.$scope.taskDetails.status == "Completed" || _this.$scope.taskDetails.status == "Expired"){
							_this.$scope.setStatusPermission = false;
							_this.$scope.removeDelegatePermission = false;
							return;
						}
						
						if (_this.$scope.permission.suspend
								&& (_this.$scope.taskDetails.status == 'Active' || _this.$scope.taskDetails.status == 'Resubmitted')) {
							_this.$scope.suspendPermission = true;
						}
	
						if (_this.$scope.permission.resume
								&& _this.$scope.taskDetails.status == 'Suspended') {
							_this.$scope.resumePermission = true;
							_this.$scope.activePermission = true;
							_this.$scope.cancelPermission = true;
							_this.$scope.errorPermission = true;
						}
						
						if (_this.$scope.permission.cancel
								&& (_this.$scope.taskDetails.status == 'Active' || _this.$scope.taskDetails.status == 'Resubmitted')) {
							_this.$scope.cancelPermission = true;
						}
						if (_this.$scope.permission.complete
								&& (_this.$scope.taskDetails.status == 'Active' || _this.$scope.taskDetails.status == 'Resubmitted')) {
							_this.$scope.completePermission = true;
						}
						if (_this.$scope.taskDetails.status == 'Active' || _this.$scope.taskDetails.status == 'Resubmitted') {
							_this.$scope.errorPermission = true;
							_this.$scope.expiredPermission = true;
						}
						if(_this.$scope.permission.resume && (_this.$scope.taskDetails.status == 'Active' || _this.$scope.taskDetails.status == 'Resubmitted')){
							_this.$scope.resubmitPermission = true;
						}
						
						if(_this.$scope.permission.delegate){
							_this.$scope.delegatePermission = true;
						}
	
						if (!(_this.$scope.activePermission || _this.$scope.cancelPermission
								|| _this.$scope.completePermission
								|| _this.$scope.errorPermission || _this.$scope.expiredPermission || _this.$scope.suspendPermission)) {
							_this.$scope.setStatusPermission = false;
						}
						
						if(_this.$scope.permission.assign){
							_this.$scope.assignPermission = true;		
						}
						if(_this.$scope.permission.accept && _this.$scope.taskDetails.status != 'Scheduled' ){		
							_this.$scope.acceptForPermission = true;
							_this.$scope.canViewAcceptButton();
						}
						
						if( typeof _this.$scope.taskDetails.delegatedFromList =="undefined" 
							&& typeof _this.$scope.taskDetails.delegatedToList =="undefined"){		
							_this.$scope.removeDelegatePermission = false;
						}else if(_this.$scope.delegatePermission){
							_this.$scope.removeDelegatePermission = true;
						}
					};
					
					this.$scope.canViewAcceptButton = function(){
						var scope = this;
						scope.viewAcceptButton = false;
						if(scope.acceptForPermission && scope.taskDetails.acceptedByList){
							scope.viewAcceptButton = true;
							if(scope.utilService.isFalse(scope.gadgetService.getShowAcceptMultipleTimes())){
								scope.viewAcceptButton=false;
								if( Object.prototype.toString.call( scope.taskDetails.acceptedByList ) === '[object Array]' ) {
									if(scope.taskDetails.acceptedByList.toString().toLowerCase().indexOf(scope.sharedService.getCurrentUser().toLowerCase())>=0){
										scope.viewAcceptButton=true;
									}  
								}else {
									if(scope.taskDetails.acceptedByList.toString().toLowerCase()==scope.sharedService.getCurrentUser().toLowerCase()){
										scope.viewAcceptButton=true; 
									} 
								}
							} 
						} else {
							scope.viewAcceptButton = true;
						}
					};

					this.$scope.invokeTaskAction = function(taskid,action,subAction){
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "invokeTaskAction"));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskid").replace("{1}",taskid));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "action").replace("{1}",action));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "subAction").replace("{1}",subAction));
						
						_this.$scope.gadgetService.listManagementUtilService.invokeLMTaskAction(_this.$scope,taskid,action,subAction,_this.$scope.gadgetService.actionSuccessDetailCallback);
					};
					
					this.$scope.assignTask = function(){
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "assignTask"));
						
						if(_this.$scope.userPreferences.peoplePickerClassicView == "true" || _this.$scope.userPreferences.peoplePickerClassicView == true){
							_this.$scope.peoplePickerService.launchBCPeoplePicker(_this.$scope.peoplePickerTemplateURL,_this.$scope.config.params.taskId,_this.$scope.PEOPLE_PICKER_SOURCE_CONSTANT.ASSIGN_TO,_this.$scope);
						}else{
							_this.$scope.gadgetService.launchPeoplePicker(_this.$scope,_this.$scope.config.params.taskId,_this.$scope.gadgetService.assignToApplyCallback,TLMSourceConstants.TASK_DETAILS);
						}
					};
					
					this.$scope.acceptTaskConfirmDialog = function(taskId){
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "acceptTaskConfirmDialog"));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",taskId));
						
						var dialogMessage = MessageConstants.ACCEPT_TASK_ACTION.replace("{0}", taskId);
						_this.$scope.partialsLoaderService.launchConfirmDialog(dialogMessage,function(){
							_this.$scope.gadgetService.acceptTask(taskId);
						});
					};
					
				    this.$scope.acceptFor=function(){
				    	_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "acceptFor"));
				    	
				    	if(_this.$scope.userPreferences.peoplePickerClassicView == "true" || _this.$scope.userPreferences.peoplePickerClassicView == true){
				    		_this.$scope.peoplePickerService.launchBCPeoplePicker(_this.$scope.peoplePickerTemplateURL,_this.$scope.config.params.taskId,_this.$scope.PEOPLE_PICKER_SOURCE_CONSTANT.ACCEPT_FOR,_this.$scope);
				    	}else{
				    		_this.$scope.gadgetService.launchAcceptForPeoplePicker(_this.$scope,_this.$scope.config.params.taskId,_this.$scope.gadgetService.acceptForApplyCallback,TLMSourceConstants.TASK_DETAILS);	
				    	}
				    };
				    
				  	this.$scope.delegateTask=function(){	
				  		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "delegateTask"));
				  		
				  		if(_this.$scope.userPreferences.peoplePickerClassicView == "true" || _this.$scope.userPreferences.peoplePickerClassicView == true){
				    		_this.$scope.peoplePickerService.launchBCPeoplePicker(_this.$scope.peoplePickerTemplateURL,_this.$scope.config.params.taskId,_this.$scope.PEOPLE_PICKER_SOURCE_CONSTANT.DELEGATE,_this.$scope,PARAM_CONSTANTS.EMPTY,PARAM_CONSTANTS.EMPTY,PARAM_CONSTANTS.EMPTY,{"multiselect":'false'});
				    	}else{
				    		_this.$scope.gadgetService.launchBasicDelegatePeoplePicker(_this.$scope,_this.$scope.config.params.taskId,_this.$scope.gadgetService.basicDelegateApplyCallback,TLMSourceConstants.TASK_DETAILS);
				    	}
				    };
		       } catch(exception){
		               console.error("Gadget Exception in defineScope block of taskDetailsHeader_0EC66CEB_FFD7_1033_AE9E_1_Controller: "+exception);
		       }  
       },
});
/*
* Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
*/
taskDetailsHeader_0EC66CEB_FFD7_1033_AE9E_1_Controller.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','config','PermissionService','GadgetService','ListManagementService','RootService','LocalizationService','SharedService','$uibModal','PeoplePickerService','UtilService','PartialsLoaderService'];

