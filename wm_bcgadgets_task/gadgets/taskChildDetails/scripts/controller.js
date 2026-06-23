
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
 * taskChildDetails
 */

var taskChildDetails_72EC9DD1_FFE4_1034_808E_1_Controller = BaseController.extend({
	/**
	 * Constructor function to handle the initialization of the controller.
	 */
	init: function($scope, restClient, eventBus, log, config,  SharedService, GadgetService,LocalizationService,PermissionService,UtilService,PartialsLoaderService,PeoplePickerService) {
		try {
			/*
			 * Initialize the BaseController with the $scope, eventBus and restClient object
			 */
			
			$scope.uuid = UtilService.generateUUID(); // have to initialize before the super/
			this._super($scope, eventBus, restClient, config);
			this.$scope.URLS = this.URLS;
			this.$scope.sharedService = SharedService;
			this.$scope.gadgetService = GadgetService;
			this.$scope.permissionService = PermissionService;
			this.$scope.utilService = UtilService;
			this.$scope.partialsLoaderService = PartialsLoaderService;
			this.$scope.peoplePickerService = PeoplePickerService;
			this.$scope.noParentTaskId = true;
			this.$scope.taskTypePermission = {};
			
			this.$scope.peoplePickerTemplateURL = "/bcgadgetstask/gadgets/taskChildDetails/views/peoplePickerPartials.html";
			this.$scope.PEOPLE_PICKER_SOURCE_CONSTANT = {
  				  "ASSIGN_TO" 	: "ASSIGN_TO",
  				  "ACCEPT_FOR"	: "ACCEPT_FOR",
  				  "DELEGATE"	: "DELEGATE"
  		  	};
			this.$scope.instance = "taskChildDetails_72EC9DD1_FFE4_1034_808E_1_Controller";
			

			if(this.$scope.validateConfig()){
				this.$scope.getPreferences();
				if(this.$scope.utilService.isUnDefined(this.$scope.permissionService.globalPermissions.canViewTaskListActions)){
    				this.$scope.permissionService.initializeGlobalPermissions();
				}else{
					this.$scope.canCreateGroupTask = this.$scope.permissionService.globalPermissions.createGroupTaskPrivilege;
					this.$scope.canCreateGroupTaskTemplatePrivilege=this.$scope.permissionService.globalPermissions.createGroupTaskTemplatePrivilege;
				}
			}
			
			this.$scope.$on("localizeResourcesUpdated", function(event,object){
    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
    		});
    		
    		if(LocalizationService.dictionary){
    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
    		}

		} catch (exception) {
			console.error("Gadget Exception in init block of taskChildDetails_72EC9DD1_FFE4_1034_808E_1_Controller: " + exception);
		}

	},

	defineListeners: function() {
		this._super();
		this.eventBus.addEventListener(EventConstants.LOAD_CHILD_TASKS, this._handleEvents.bind(this));
		this.eventBus.addEventListener(EventConstants.GLOBAL_PERMISSION_LOADED, this._handleEvents.bind(this));
		this.eventBus.addEventListener(EventConstants.TASK_ASSIGN_TO_USER, this._handleEvents.bind(this));
		this.eventBus.addEventListener(EventConstants.ACCEPT_TASK_SUCCESSFUL, this._handleEvents.bind(this));
		this.eventBus.addEventListener(EventConstants.ACCEPT_FOR_TASK_SUCCESSFUL, this._handleEvents.bind(this));
		this.eventBus.addEventListener(EventConstants.TASK_TYPE_PERMISSION_LOADED + "_" + this.$scope.uuid, this._handleEvents.bind(this));
	},

	destroy: function(event) {
		this.eventBus.removeEventListener(EventConstants.LOAD_CHILD_TASKS, this._handleEvents.bind(this));
		this.eventBus.removeEventListener(EventConstants.GLOBAL_PERMISSION_LOADED, this._handleEvents.bind(this));
		this.eventBus.removeEventListener(EventConstants.TASK_ASSIGN_TO_USER, this._handleEvents.bind(this));
		this.eventBus.removeEventListener(EventConstants.ACCEPT_TASK_SUCCESSFUL, this._handleEvents.bind(this));
		this.eventBus.removeEventListener(EventConstants.ACCEPT_FOR_TASK_SUCCESSFUL, this._handleEvents.bind(this));
		this.eventBus.removeEventListener(EventConstants.TASK_TYPE_PERMISSION_LOADED + "_" + this.$scope.uuid, this._handleEvents.bind(this));
	},

	_handleEvents: function(eventType, payload, context) {
		var _this = this;
		switch(eventType){
		case EventConstants.LOAD_CHILD_TASKS:
			_this.$scope.config.params.parentTaskId = payload.parentTaskId;
			_this.$scope.getTaskChildrenStatus();
			break;
		case EventConstants.TASK_TYPE_PERMISSION_LOADED + "_" + _this.$scope.uuid:
			var taskTypePermission = _this.$scope.permissionService.getTaskTypePermissions(payload);
			_this.$scope.gadgetService.resolvePermissionsForTaskActions(taskTypePermission,_this.$scope,context,null,_this.$scope.permissionCallback); // context acting as status
			break;
		case EventConstants.GLOBAL_PERMISSION_LOADED:
			this.$scope.canCreateGroupTask = this.$scope.permissionService.globalPermissions.createGroupTaskPrivilege;
			this.$scope.canCreateGroupTaskTemplatePrivilege=this.$scope.permissionService.globalPermissions.createGroupTaskTemplatePrivilege;
			break;
		case EventConstants.TASK_ASSIGN_TO_USER:
		case EventConstants.ACCEPT_TASK_SUCCESSFUL:
		case EventConstants.ACCEPT_FOR_TASK_SUCCESSFUL:	
			this.$scope.getTaskDetailByTaskId(_this.$scope,payload.taskId);
			break;
		}
	},

	defineScope: function() {
		try {
			var _this = this;
			
			this.$scope.initTaskTypePermission = function(taskTypeID,status,taskID){
				var taskTypePermission = _this.$scope.permissionService.getTaskTypePermissions(taskTypeID);
				_this.$scope.selectedChildTaskID = taskID;
				if(!taskTypePermission){ // If not available in cache, invoke REST.
					_this.$scope.permissionService.initTaskTypePermission(_this.$scope,taskTypeID,status); 
				}else{ // load from the cache
					_this.$scope.gadgetService.resolvePermissionsForTaskActions(taskTypePermission,_this.$scope,status,null,_this.$scope.permissionCallback);
				}
			};
			
			this.$scope.permissionCallback = function(){
				if(_this.$scope.selectedChildTaskID){
					for(var i=0;i<_this.$scope.visibleChildTaskList.length;i++){
						if(_this.$scope.visibleChildTaskList[i].id == _this.$scope.selectedChildTaskID){
							if(_this.$scope.utilService.isEmpty(_this.$scope.visibleChildTaskList[i].delegatedFromList) && 
							   _this.$scope.utilService.isEmpty(_this.$scope.visibleChildTaskList[i].delegatedToList)){
								_this.$scope.removeDelegatePermission = false;
							}	
							break; 
						} 
					}
				}
			};
			
			this.$scope.invokeTaskAction = function(taskid,action,subAction){
				_this.$scope.gadgetService.listManagementUtilService.invokeLMTaskAction(_this.$scope,taskid,action,subAction,_this.$scope.getTaskDetailByTaskId);
			};
			
			this.$scope.assignTask = function(taskID){
				if(_this.$scope.utilService.isTrue(_this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.DISABLE_PEOPLE_PICKER_CLASSIC_VIEW))){
					_this.$scope.peoplePickerService.launchBCPeoplePicker(_this.$scope.peoplePickerTemplateURL,taskID,
							_this.$scope.PEOPLE_PICKER_SOURCE_CONSTANT.ASSIGN_TO,_this.$scope);
				}else{
					_this.$scope.gadgetService.launchPeoplePicker(_this.$scope,taskID,_this.$scope.gadgetService.assignToApplyCallback,TLMSourceConstants.TASK_DETAILS);
				}
			};
			
		    this.$scope.acceptFor=function(taskID){
		    	if(_this.$scope.utilService.isTrue(_this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.DISABLE_PEOPLE_PICKER_CLASSIC_VIEW))){
		    		_this.$scope.peoplePickerService.launchBCPeoplePicker(_this.$scope.peoplePickerTemplateURL,taskID,_this.$scope.PEOPLE_PICKER_SOURCE_CONSTANT.ACCEPT_FOR,_this.$scope);
		    	}else{
		    		_this.$scope.gadgetService.launchAcceptForPeoplePicker(_this.$scope,taskID,_this.$scope.gadgetService.acceptForApplyCallback,TLMSourceConstants.TASK_DETAILS);	
		    	}
		    };
		    
		  	this.$scope.delegateTask=function(taskID){	
		  		if(_this.$scope.utilService.isTrue(_this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.DISABLE_PEOPLE_PICKER_CLASSIC_VIEW))){
		    		_this.$scope.peoplePickerService.launchBCPeoplePicker(_this.$scope.peoplePickerTemplateURL,taskID,_this.$scope.PEOPLE_PICKER_SOURCE_CONSTANT.DELEGATE,_this.$scope,PARAM_CONSTANTS.EMPTY,PARAM_CONSTANTS.EMPTY,PARAM_CONSTANTS.EMPTY,{"multiselect":'false'});
		    	}else{
		    		_this.$scope.gadgetService.launchBasicDelegatePeoplePicker(_this.$scope,taskID,_this.$scope.gadgetService.basicDelegateApplyCallback,TLMSourceConstants.TASK_DETAILS);
		    	}
		    };
			
			this.$scope.acceptTaskConfirmDialog = function(taskId){
				var dialogMessage = MessageConstants.ACCEPT_TASK_ACTION.replace("{0}", taskId);
				_this.$scope.partialsLoaderService.launchConfirmDialog(dialogMessage,function(){
					_this.$scope.gadgetService.acceptTask(taskId);
				});
			};
			
			this.$scope.launchCreateGroupTaskModal =  function(taskDetails,fromTaskTypePanel,uuid,scope){
					
				var taskTypeDefaultId = _this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.TASKTYPE_DEFAULT_ID);
					var defaultColumnValue =  (taskTypeDefaultId ==  TASK_ID_DISPLAY_CONSTANT.TASK_NAME &&  taskDetails.name && taskDetails.name.trim().length > 0) ?  taskDetails.name : 
					(taskTypeDefaultId == TASK_ID_DISPLAY_CONSTANT.CUSTOM_ID && taskDetails.customTaskID != undefined && taskDetails.customTaskID.trim().length > 0) ?
							taskDetails.customTaskID : taskDetails.id;
				
				_this.$scope.gadgetService.launchCreateGroupTaskModal({'taskId':taskDetails.id,'defaultColumnValue':defaultColumnValue},fromTaskTypePanel,uuid);
			};
			
			this.$scope.getPreferences = function(){
				var userPreferenceInput = [];
				userPreferenceInput.push({"preferenceName" : "taskTypeDefaultId","preferenceType":"sbpmPreferences"});
				userPreferenceInput.push({"preferenceName" : "peoplePickerClassicView","preferenceType":"sbpmPreferences"});
				userPreferenceInput.push({"preferenceName" : "peoplePickerPageSize","preferenceType":"sbpmPreferences"});
				userPreferenceInput.push({"preferenceName" : PREFERENCE_CONSTANTS.CUURENT_USER_ID,"preferenceType" : "sbpmPreferences"});
				
				var data = {"userPreferenceInput" : userPreferenceInput};
				_this.restClient.invoke(REST_URLS.GET_MULTIPLE_USER_PREFRENECES,function(response){
					if(response){
						_this.$scope.sharedService.setMultipleUserPreferences(response);
						
						_this.$scope.getTaskChildrenStatus();
					}
				},function(response){
					_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url,"source":_this.$scope.instance});
				},PARAM_CONSTANTS.EMPTY,data);
			};
			
			this.$scope.validateConfig = function(){
				if(_this.$scope.utilService.isEmpty(_this.$scope.config.params.parentTaskId)){
					return false;
				}else{
					return true;
				}
			};
			
			this.$scope.getTaskDetailByTaskId = function(scope,taskId) {	
				
				var _taskID = taskId;
				_this.restClient.invoke(REST_URLS.TASK_DETAILS, function(response) {
					
					for(var i=0;i<_this.$scope.visibleChildTaskList.length;i++){
						if(_this.$scope.visibleChildTaskList[i].id == _taskID){
							_this.$scope.visibleChildTaskList[i] = response; // update the row 
							break; 
						}
					}
				}, function(response,status, headers, config, scope) {
					if(response == MessageConstants.TASK_ID_NOT_FOUND){
						for(var i=0;i<_this.$scope.visibleChildTaskList.length;i++){
							if(_this.$scope.visibleChildTaskList[i].id == _taskID){
								_this.$scope.visibleChildTaskList.splice(i,1); // remove an element if it is delete operation.
								if(_this.$scope.visibleChildTasks.length > 4){
									_this.$scope.visibleChildTaskList.push(_this.$scope.visibleChildTasks[4]); //always push the 5th element
								}
								break; 
							}
						}
					}else{
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.TASK_DETAILS.url + "/"+taskId,"source":_this.$scope.instance});
					}
				}, null, null, null, _taskID);
			};
			
			this.$scope.getTaskChildrenStatus = function(){
				if(_this.$scope.config.params.parentTaskId == null){
					_this.$scope.noParentTaskId = false;
					return;
				}
				var m_parentTaskId = _this.$scope.config.params.parentTaskId;
				
				_this.restClient.invoke( REST_URLS.TASK_COLLABORATION, 
					function(response,status, headers, config) {

						var childTasks = response.tasks;
						_this.$scope.userPreferences = {};
						_this.$scope.userPreferences.taskTypeDefaultId = _this.$scope.sharedService.getUserPreferenceByName("taskTypeDefaultId");
						if( childTasks && Object.prototype.toString.call( childTasks ) != '[object Array]' ) {
							childTasks = new Array();
							childTasks.push(response.tasks);
						}
						
						_this.$scope.childTasks = childTasks;


						_this.$scope.visibleChildTasks=_this.$scope.childTasks;
						
						_this.$scope.visibleChildTaskList = new Array();
						if(_this.$scope.visibleChildTasks && _this.$scope.visibleChildTasks.length > 5){
			  				for(var i=0 ; i<5; i++){
			  					_this.$scope.visibleChildTaskList.push(_this.$scope.visibleChildTasks[i]);
			  				}	
			  			}else{
			  				_this.$scope.visibleChildTaskList = _this.$scope.visibleChildTasks;
			  			}
						
					}, 
					function() {
						console.error("ERROR");
					},
					[{"name":"taskId","value":m_parentTaskId}],
					"",	null);	
				};
				
				this.$scope.showAllTasks = function(){
		  			_this.$scope.visibleChildTaskList = _this.$scope.visibleChildTasks;
				};

		} catch (exception) {
			console.error("Gadget Exception in defineScope block of taskChildDetails_72EC9DD1_FFE4_1034_808E_1_Controller: " + exception);
		}
	},

});

/*
 * Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
 */
taskChildDetails_72EC9DD1_FFE4_1034_808E_1_Controller.$inject = ['$scope', 'RestServiceProvider', 'EventBus', '$log', 'config',  'SharedService', 'GadgetService','LocalizationService','PermissionService',
                                                                 'UtilService','PartialsLoaderService','PeoplePickerService'];