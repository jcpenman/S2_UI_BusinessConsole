//Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

/**
 * @author BHTI
 */
var ToDoController = BaseController.extend({
	
	/**
	 * Initialize To-Do  Controller
	 * 
	 * @param $scope: current controller scope
	 * @param RestServiceProvider: provider for all REST based invocations
	 * @param EventBus: GlobalEventBus
	 */
	init : function(scope,RestServiceProvider,EventBus,$log,PollingService,PermissionService, timeout, SharedService,PartialsLoaderService,UtilService,LocalizationService,GadgetService) {
		this._super(scope,EventBus,RestServiceProvider);
		var _this = this;
		this.$scope.groupTaskTemplates = "";
		this.$scope.pollingService=PollingService;
		this.$scope.permissionService = PermissionService;
		this.$scope.partialsLoaderService = PartialsLoaderService;
		this.$scope.sharedService = SharedService;
		this.$scope.utilService = UtilService;
		this.$scope.localizationService = LocalizationService;
		this.$scope.gadgetService = GadgetService;

		this.$scope.openedTab = "savedTemplates";
		this.$scope.gtTemplateIsGlobal = "false";
		this.$scope.isTemplateModified = false;
		this.$scope.timeout=timeout;
		this.$scope.$log = $log;

		this.$scope.instance = "ToDoController";
		this.$scope.logger = this.$scope.$log.getInstance(scope.instance, scope.sharedService.getLogLevel());
		this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
		this.$scope.$on("localizeResourcesUpdated", function(event,object){
			_this.$scope.i18n = LocalizationService.dictionary;
			_this.$scope.geti18n = function(){
				return _this.$scope.localizationService.dictionary;
			}
		});
		
		if(LocalizationService.dictionary){
			this.$scope.i18n = LocalizationService.dictionary;
			this.$scope.geti18n = function() {
				return _this.$scope.localizationService.dictionary;
			}
		}
		
		if(!this.$scope.canCreateGroupTask)
			this.$scope.canCreateGroupTask = false;
		if(!this.$scope.canCreateGroupTaskTemplate)
			this.$scope.canCreateGroupTaskTemplate = false;
		
		this.$scope.rows = [{"key":'row_'+this.$scope.utilService.generateUUID(), "isChecked":"false", "isFailed":"false"}];
		this.$scope.maxGroupTaskTemplateSize = 100;
		
		// Method initialization
		this.$scope.initGroupTaskPollingEnabled(); // Enable polling
		this.$scope.enableActionButtons(); // Enable Action Buttons
		this.$scope.initGroupTaskPermissions(); // Initialize the permission.
		this.$scope.initGroupTaskModalAssets(); // Initialize the assets.
	},
	
	defineListeners:function(){
		this._super();
		var scope=this.$scope;
		scope.eventBus.addEventListener(EventConstants.GLOBAL_PERMISSION_LOADED,this._handleEvents.bind(this));
	},
	
	destroy : function(event) {
		var scope=this.$scope;
		scope.eventBus.removeEventListener(EventConstants.GLOBAL_PERMISSION_LOADED,this._handleEvents.bind(this));
	},

	_handleEvents:function(eventType,payload,context){
		var scope=this.$scope;
		switch(eventType){
		case EventConstants.GLOBAL_PERMISSION_LOADED: 
			scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.GLOBAL_PERMISSION_LOADED));
			this.$scope.initGroupTaskPermissions();
			break;
		}
	},
	defineScope : function() {
		var scope = this.$scope;
		var _this = this;
		
		/**
		 * Initialize the global permission. If the permission is already loaded go ahead and initialize it, 
		 * else initialize it via global permission that will trigger GLOBAL_PERMISSION_LOADED event once it's loaded successfully. 
		 */
		this.$scope.initGroupTaskPermissions = function(){
			if(_this.$scope.utilService.isTrue(_this.$scope.permissionService.globalPermissionLoaded)){
				_this.$scope.canCreateGroupTaskTemplate = _this.$scope.permissionService.globalPermissions.createGroupTaskTemplatePrivilege;
				_this.$scope.canCreateGroupTask = _this.$scope.permissionService.globalPermissions.createGroupTaskPrivilege;
				_this.$scope.canReadPublicGroupTaskTemplate = _this.$scope.canCreateGroupTaskTemplate || _this.$scope.permissionService.globalPermissions.readPublicGroupTaskTemplatePrivilege;
				_this.$scope.canCreateGroupTaskFromTemplate = _this.$scope.canCreateGroupTask && _this.$scope.canReadPublicGroupTaskTemplate;
				_this.$scope.canCreateGroupTaskORTemplate = _this.$scope.canCreateGroupTask || _this.$scope.canCreateGroupTaskTemplate;
				_this.$scope.tab2Header = _this.$scope.canCreateGroupTaskTemplate ? TAB_CONSTANTS.CREATE_TODO_LIST : TAB_CONSTANTS.START_TODO_LIST_WO_TEMPLATE;
			}else{
				_this.$scope.permissionService.initializeGlobalPermissions();
			}
		};
		
		/**
		 * Initialize the assests
		 */
		this.$scope.initGroupTaskModalAssets = function(){
			if(_this.$scope.partialsLoaderService.toDOTaskModalInstance && _this.$scope.partialsLoaderService.toDOTaskModalInstance.fromTaskTypePanel){
				_this.$scope.taskType = _this.$scope.partialsLoaderService.toDOTaskModalInstance.payload;
				_this.$scope.taskId = null;
				_this.$scope.fromTaskTypePanel = true;
				_this.$scope.getAllGroupTaskTemplate();
				_this.$scope.clearExistingTemplateEntries();
				_this.$scope.hideProgressbar();
			}else{
				_this.$scope.taskType = null;
				_this.$scope.taskId = _this.$scope.partialsLoaderService.toDOTaskModalInstance.payload.taskId;
				_this.$scope.defaultColumnValue = _this.$scope.partialsLoaderService.toDOTaskModalInstance.payload.defaultColumnValue;
				_this.$scope.fromTaskTypePanel = false;
				_this.$scope.getAllGroupTaskTemplate();
				_this.$scope.clearExistingTemplateEntries();
				_this.$scope.hideProgressbar();
			}
			_this.$scope.getTasksDataForList();
		};
		
		scope.addRow = function() {
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","addRow"));
			if(scope.rows.length < parseInt(scope.maxGroupTaskTemplateSize)) {
			    scope.rows.push({"key":'row_'+scope.utilService.generateUUID(), "isChecked":"false","isFailed":"false"}); 
			} else {
				var alertMessage=MessageConstants.TODOLIST_TEMPLATE_MAXLIMIT_WARNING.replace('{0}',scope.maxGroupTaskTemplateSize);							
				scope.partialsLoaderService.launchAlertBox(alertMessage);
				return;
			}
			scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.UPDATE_SCROLL_TABLE_SCROLL));
			scope.eventBus.fireEvent(EventConstants.UPDATE_SCROLL_TABLE_SCROLL);
	    };
	    
		scope.removeRow = function(rowIndex) {
	    	scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","removeRow"));
	    	scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "rowIndex").replace("{1}",rowIndex));
		    var index = scope.rows.indexOf(rowIndex);
		    if (index > -1) {
		    	if(!(scope.rows.length==1&&index==0)){
		    		scope.rows.splice(index, 1);
		    	}
		    }  
		};
		
		scope.addRowExistingTemplate = function() {
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","addRowExistingTemplate"));
			var newTemplateEntry = {"priority":"0", "queueTaskImmediate":"true"};
			if(scope.selectedTemplateEntries.taskTemplateEntryList.length < parseInt(scope.maxGroupTaskTemplateSize)) {
		    	scope.selectedTemplateEntries.taskTemplateEntryList.push(newTemplateEntry); 
		    	scope.isTemplateModified = true;
			} else {
				var alertMessage=MessageConstants.TODOLIST_TEMPLATE_MAXLIMIT_WARNING.replace('{0}',scope.maxGroupTaskTemplateSize);							
				scope.partialsLoaderService.launchAlertBox(alertMessage);
				return;
			}
			scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.UPDATE_SCROLL_TABLE_SCROLL));
			scope.eventBus.fireEvent(EventConstants.UPDATE_SCROLL_TABLE_SCROLL);
	    };
	    
		scope.removeRowExistingTemplate = function(rowIndex) {
	    	scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","removeRowExistingTemplate"));
	    	scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "rowIndex").replace("{1}",rowIndex));
		    var index = scope.selectedTemplateEntries.taskTemplateEntryList.indexOf(rowIndex);
		    if(!(scope.selectedTemplateEntries.taskTemplateEntryList.length==1&&rowIndex==0)){
		    	scope.selectedTemplateEntries.taskTemplateEntryList.splice(rowIndex, 1);
		    	scope.isTemplateModified = true;
		    }
		};	
		
		
		this.$scope.closeGroupTaskModal = function(){
			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "closeGroupTaskModal"));
			
			// Hide the progress bars and enable action buttons.
			_this.$scope.hideProgressbar();
			_this.$scope.enableActionButtons();
			
			_this.$scope.partialsLoaderService.closeTodoModal();
			
			//To-Do Refresh the List management
			/*var uuid =jQuery("#createGroupTaskModal").attr("uuid");
			if(uuid){
				var refreshElement = jQuery(".cb-table").closest("[uuid="+uuid +"]").find(".pagination-load");
				if(refreshElement){
					refreshElement.trigger( "click" );
				}
			}*/
			
			//Todo if called from task details modal. Refresh todo data
			scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.UPDATE_TASK_DETAILS_TODO));
			scope.eventBus.fireEvent(EventConstants.UPDATE_TASK_DETAILS_TODO);
		};
		
		scope.initGroupTaskPollingEnabled = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "initGroupTaskPollingEnabled"));
			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_USER_PREFERENCES.url));
			this.restClient.invoke(	REST_URLS.GET_USER_PREFERENCES,	function(response) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_USER_PREFERENCES.url).replace("{1}", JSON.stringify(response)));
						scope.groupTaskPollingEnabled = response.groupTaskPollingEnabled[0];
					},
					function(response, status, headers, config,	$scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_USER_PREFERENCES.url).replace("{1}", JSON.stringify(response)));
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK_STATUS.replace("{0}", status));
						eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.ALL_USER_PREFERENCES.url,"source":scope.instance});
				},null, null, scope,"groupTaskPollingEnabled");
		};
		
		// ********* Templates related functions *************** //
		scope.showSelectedTemplateEntries=function(selectedTemplate){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "showSelectedTemplateEntries"));
			scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "selectedTemplate").replace("{1}",selectedTemplate));
			scope.timeout(function(){
				jQuery("#groupTasktemplateValidation").removeAttr("data-hint");
				var taskTemplateEntryList = [];
				
				if(selectedTemplate && selectedTemplate.taskTemplateEntryList){
					taskTemplateEntryList = selectedTemplate.taskTemplateEntryList;
				}else{
					selectedTemplate = {}; // Initialize the selected template if it is removed one.
				}
				
				for(var key in taskTemplateEntryList){
					if(taskTemplateEntryList.hasOwnProperty(key) && taskTemplateEntryList[key].expireDate != null){
						taskTemplateEntryList[key].expireDate=new Date(taskTemplateEntryList[key].expireDate);
					}
					if(taskTemplateEntryList.hasOwnProperty(key) && taskTemplateEntryList[key].taskScheduleDate != null){
						taskTemplateEntryList[key].taskScheduleDate=new Date(taskTemplateEntryList[key].taskScheduleDate);
					}
				}
				selectedTemplate.taskTemplateEntryList=taskTemplateEntryList;
				scope.selectedTemplateEntries = selectedTemplate;
				scope.isTemplateModified = false;
			}, 10);
			scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","showSelectedTemplateEntries"));
		};
		
		scope.setSelectedTab = function(tab) {
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "setSelectedTab"));
			scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tab").replace("{1}",tab));
			
			scope.openedTab = tab;
		};
		
		scope.clearExistingTemplateEntries = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "clearExistingTemplateEntries"));
			scope.selectedTemplateEntries=null;
		};
		
		scope.clearNewTemplateEntries = function(){
			scope.logger.info("Invoked clearNewTemplateEntries()");
			scope.rows = [{"key":'row_'+scope.utilService.generateUUID(), "isChecked":"false", "isFailed":"false"}];
		};
		
		scope.saveGroupTaskTemplate = function(){
			scope.partialsLoaderService.launchToDoTaskSaveModalInstance(scope.getTaskTemplateEntryList(jQuery("#newGroupTaskTemplate")));
		};
		
		
		/**
		 * Delete the existing template.
		 */
		scope.deleteTemplate = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "deleteTemplate"));
			
			if(_this.$scope.utilService.isEmpty(_this.$scope.selectedTemplateEntries) || _this.$scope.utilService.isEmpty(_this.$scope.selectedTemplateEntries.groupdbID)){
				_this.$scope.partialsLoaderService.launchAlertBox(MessageConstants.SELECT_TODOLIST_TEMPLATE);
				return;
			}
			var templateId = scope.selectedTemplateEntries.groupdbID;
			var templateName = scope.selectedTemplateEntries.groupName;
			
			
			var dialogMessage = MessageConstants.GROUP_TASK_DELETE_CONFIRM;
			dialogMessage = dialogMessage.replace("{0}", templateName);
			scope.partialsLoaderService.launchConfirmDialog(dialogMessage,function(){
				scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.DELETE_GROUPTASK_TEMPLATE.url));
				scope.restClient.invoke(REST_URLS.DELETE_GROUPTASK_TEMPLATE,
						function(response,status, headers, config,scope) {
							scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.DELETE_GROUPTASK_TEMPLATE.url).replace("{1}", JSON.stringify(response)));
							scope.eventBus.fireEvent(NotificationConstants.SUCCESS,MessageConstants.DELETE_TODO_LIST_TEMPLATE_SUCCESS_NOTIFICATION.replace("{0}",templateId));
							scope.clearExistingTemplateEntries();
							scope.getAllGroupTaskTemplate();
						}, 
						function(error) {
							scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.DELETE_GROUPTASK_TEMPLATE.url).replace("{1}", JSON.stringify(error)));
						},"","",scope,templateId);
			});
		};
		
		/**
		 * Update the existing template.
		 */
		scope.updateTemplate = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "updateTemplate"));
			var jsonData = {};
			
			if(_this.$scope.utilService.isEmpty(_this.$scope.selectedTemplateEntries) || _this.$scope.utilService.isEmpty(_this.$scope.selectedTemplateEntries.groupdbID)){
				_this.$scope.partialsLoaderService.launchAlertBox(MessageConstants.SELECT_TODOLIST_TEMPLATE);
				return;
			}
			jsonData.groupdbID = scope.selectedTemplateEntries.groupdbID;
			jsonData.groupName = scope.selectedTemplateEntries.groupName;
			jsonData.isGlobal = scope.selectedTemplateEntries.isGlobal;
			//get TaskTemplateEntryList
			var taskInfo = scope.getTaskTemplateEntryList(jQuery("#existingTemplateEntriesTableGroupTask"));		
			jsonData.taskTemplateEntryList =taskInfo;
			
			// set the modifiedTemplate flag to false
			//	scope.isTemplateModified = false;
			
			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.UPDATE_GROUPTASK_TEMPLATE.url));
			this.restClient.invoke(REST_URLS.UPDATE_GROUPTASK_TEMPLATE,
					function(response,status, headers, config,scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.UPDATE_GROUPTASK_TEMPLATE.url).replace("{1}", JSON.stringify(response)));
						scope.eventBus.fireEvent(NotificationConstants.SUCCESS,MessageConstants.UPDATE_TODO_LIST_TEMPLATE_SUCCESS_NOTIFICATION);
						// set the modifiedTemplate flag to false
						scope.isTemplateModified = false;
					}, 
					function(error) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.UPDATE_GROUPTASK_TEMPLATE.url).replace("{1}", JSON.stringify(response)));
					},"",JSON.stringify(jsonData),scope,jsonData.groupdbID);	
		};
		
		scope.getTemplate = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTemplate"));
			var templateId = jQuery("#updategroupTasktemplateID").val();
			if(templateId == ""){
				var alertMessage="Select a template.";							
				scope.partialsLoaderService.launchAlertBox(alertMessage);
				return;
			}
			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_GROUPTASK_TEMPLATE.url));
			this.restClient.invoke(REST_URLS.GET_GROUPTASK_TEMPLATE, function(response,status, headers, config,scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_GROUPTASK_TEMPLATE.url).replace("{1}", JSON.stringify(response)));
						if(response!=null){
						}
					}, 
					function(error) {
						logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_GROUPTASK_TEMPLATE.url).replace("{1}", JSON.stringify(response)));
					},"",null,scope,templateId);
			
		};
		scope.getAllGroupTaskTemplate = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getAllGroupTaskTemplate"));
			scope.logger.debug("Invoking Rest call : "+REST_URLS.GET_ALL_GROUPTASK_TEMPLATE.url);
			this.restClient.invoke(REST_URLS.GET_ALL_GROUPTASK_TEMPLATE,
					function(response,status, headers, config,scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_ALL_GROUPTASK_TEMPLATE.url).replace("{1}", JSON.stringify(response)));
						if(response!=null){
							scope.groupTaskTemplates = response.groupTemplateAll;
							for(var key in scope.groupTaskTemplates){
								if(scope.groupTaskTemplates.hasOwnProperty(key)){
									if(scope.groupTaskTemplates[key].isGlobal){
										scope.groupTaskTemplates[key].optGroupName=LabelConstants.PUBLIC_TEMPLATES;
									}else{
										scope.groupTaskTemplates[key].optGroupName=LabelConstants.PRIVATE_TEMPLATES;
									}
								}
							}
							
							scope.totalTemplates = response.groupTemplateAll.length;
							
						}
					}, 
					function(error) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_ALL_GROUPTASK_TEMPLATE.url).replace("{1}", JSON.stringify(response)));	
					},"",null,scope,"");
		};
		// ************** Group Task Creation related functions **********************//
		
		// create group Task from saved Template with existing parent for group Task
		scope.createGroupTaskFromTaskId = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "createGroupTaskFromTaskId"));
			if(scope.selectedTemplateEntries==null){
				jQuery("#groupTasktemplateValidation").attr("data-hint",MessageConstants.SELECT_TODOLIST_TEMPLATE);
				return;
			}else{
				jQuery("#groupTasktemplateValidation").removeAttr("data-hint");
			}
			
			if(scope.isTemplateModified){
					var alertMessage=MessageConstants.TODO_LIST_MODIFIED_VALIDATION_MESSAGE;		
					scope.partialsLoaderService.launchAlertBox(alertMessage);
					return;
			}
			
			var templateId = scope.selectedTemplateEntries.groupdbID;
			var executionId = scope.utilService.generateUUID();
			scope.executionId = executionId;//May need to Change
			var param =  templateId;
			var parameters = new Array();
			var param1 = new Object();
			var param2 = new Object();
			param1.name = "parentTaskId";
			param1.value = scope.taskId;
			param2.name = "executionId";
			param2.value = executionId;
			parameters.push(param1);
			parameters.push(param2);
			scope.evaluateSequential(parameters);
			scope.prepareTaskCreation(scope.selectedTemplateEntries.taskTemplateEntryList.length);
			
			scope.logger.debug("Invoking Rest call : "+REST_URLS.CREATE_GROUP_TASK_WITH_TEMPLATE.url);
			this.restClient.invoke(REST_URLS.CREATE_GROUP_TASK_WITH_TEMPLATE,
					function(response,status, headers, config,scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.CREATE_GROUP_TASK_WITH_TEMPLATE.url).replace("{1}", JSON.stringify(response)));
						if(response!=null){
							scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.CREATE_TODO_LIST_SUCCESS_NOTIFICATION);
							scope.initiatePolling();
						}
					}, 
					function(error) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.CREATE_GROUP_TASK_WITH_TEMPLATE.url).replace("{1}", JSON.stringify(error)));
					},parameters,null,scope,param);
		};
		// create group task from saved template without parent 
		scope.createGroupTaskFromTaskType = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "createGroupTaskFromTaskType"));
			if(_this.$scope.utilService.isEmpty(_this.$scope.selectedTemplateEntries) || _this.$scope.utilService.isEmpty(_this.$scope.selectedTemplateEntries.groupdbID)){
				jQuery("#groupTasktemplateValidation").attr("data-hint",MessageConstants.SELECT_TODOLIST_TEMPLATE);
				return;
			}else{
				jQuery("#groupTasktemplateValidation").removeAttr("data-hint");
			}
			
			if(scope.isTemplateModified){
				var alertMessage=MessageConstants.TODO_LIST_MODIFIED_VALIDATION_MESSAGE;			
				scope.partialsLoaderService.launchAlertBox(alertMessage);
				return;
		}
			
			var templateId = scope.selectedTemplateEntries.groupdbID;
			// get Parent task template Info -- (post data)
			var parentData = getParentTaskInfo(jQuery("#parentTaskEntry"), scope.taskType.taskTypeID);
			
	    	var executionId = scope.utilService.generateUUID();
	    	scope.executionId = executionId;//May need to Change
	    	
			var parameters = new Array();
			//var param1 = new Object();
			var param2 = new Object();

			param2.name = "executionId";
			param2.value = executionId;
			//parameters.push(param1);
			parameters.push(param2);
			
			scope.evaluateSequential(parameters);
			
	    	scope.prepareTaskCreation(scope.selectedTemplateEntries.taskTemplateEntryList.length);
	    	
	    	scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CREATE_GROUP_TASK_WITH_TEMPLATE.url));
			this.restClient.invoke(REST_URLS.CREATE_GROUP_TASK_WITH_TEMPLATE,
				function(response,status, headers, config,scope) {	
					scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.CREATE_GROUP_TASK_WITH_TEMPLATE.url).replace("{1}", JSON.stringify(response)));
				    scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.CREATE_TODO_LIST_PARENT_TASK_SUCCESS_NOTIFICATION.replace("{0}",parentData.name));
					scope.initiatePolling();
				}, 
				function(error) {
					scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.CREATE_GROUP_TASK_WITH_TEMPLATE.url).replace("{1}", JSON.stringify(error)));
				},parameters,JSON.stringify(parentData),scope,templateId);
		};
		// Create Group Task - without template -with existing parent
		scope.createGroupTaskWithoutTemplateFromTaskId = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "createGroupTaskWithoutTemplateFromTaskId"));
			//get TaskTemplateEntryList
			var taskInfo = scope.getTaskTemplateEntryList(jQuery("#newGroupTaskTemplate"));
			var groupTask = {};
	    	var groupTemplate = {};
	    	groupTemplate.taskTemplateEntryList = taskInfo;
	    	groupTemplate.groupName="";
	    	groupTask.parentTask = null;
			groupTask.parentTaskId = scope.taskId; // existing parent
			groupTask.groupTemplate = groupTemplate;
			var executionId = scope.utilService.generateUUID();
			scope.executionId = executionId;//May need to Change
			scope.prepareTaskCreation(groupTemplate.taskTemplateEntryList.length);
			var parameters = new Array();
			scope.evaluateSequential(parameters);
			
			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CREATE_GROUP_TASK_WITHOUT_TEMPLATE.url));
			this.restClient.invoke(REST_URLS.CREATE_GROUP_TASK_WITHOUT_TEMPLATE,
					function(response,status, headers, config,scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.CREATE_GROUP_TASK_WITHOUT_TEMPLATE.url).replace("{1}", JSON.stringify(response)));
						scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.CREATE_TODO_LIST_SUCCESS_NOTIFICATION);
						scope.initiatePolling();
					}, 
					function(error) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.CREATE_GROUP_TASK_WITHOUT_TEMPLATE.url).replace("{1}", JSON.stringify(error)));
					},parameters,JSON.stringify(groupTask),scope,executionId);
		};
		// create groupTask - without template - without parent 
		scope.createGroupTaskWithoutTemplateFromTaskType = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "createGroupTaskWithoutTemplateFromTaskType"));
			// get Parent task template Info
			var parentData = getParentTaskInfo(jQuery("#parentTaskEntry"), scope.taskType.taskTypeID);
			//get TaskTemplateEntryList
			var taskInfo = scope.getTaskTemplateEntryList(jQuery("#newGroupTaskTemplate"));
			
			var groupTask = {};
	    	var groupTemplate = {};
	    	groupTemplate.taskTemplateEntryList = taskInfo;
	    	groupTemplate.groupName="";
			groupTask.parentTask = parentData;
			groupTask.parentTaskId = null;
			groupTask.groupTemplate = groupTemplate;
			
			var executionId = scope.utilService.generateUUID();
			scope.executionId = executionId;//May need to Change
			scope.prepareTaskCreation(groupTemplate.taskTemplateEntryList.length);
			var parameters = new Array();
			scope.evaluateSequential(parameters);
			
			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CREATE_GROUP_TASK_WITHOUT_TEMPLATE.url));
			this.restClient.invoke(REST_URLS.CREATE_GROUP_TASK_WITHOUT_TEMPLATE,
					function(response,status, headers, config,scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.CREATE_GROUP_TASK_WITHOUT_TEMPLATE.url).replace("{1}", JSON.stringify(response)));
						scope.eventBus.fireEvent(NotificationConstants.SUCCESS,MessageConstants.CREATE_TODO_LIST_PARENT_TASK_SUCCESS_NOTIFICATION.replace("{0}",parentData.name));
						scope.initiatePolling();
					}, 
					function(error) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.CREATE_GROUP_TASK_WITHOUT_TEMPLATE.url).replace("{1}", JSON.stringify(error)));
					},parameters,JSON.stringify(groupTask),scope,executionId);
		};
		
		scope.evaluateSequential= function(parameters){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "evaluateSequential"));
			scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "parameters").replace("{1}",parameters));
			if(scope.isSequential){
				var seqParam = new Object();
				seqParam.name = "sequential";
				seqParam.value = true;
				parameters.push(seqParam);
			}
		}
		
		// ********* Group Task Creation - utility functions *********************** //
		scope.prepareTaskCreation=function(taskListLength){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "prepareTaskCreation"));
			scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskListLength").replace("{1}",taskListLength));
			scope.disableActionButtons();
			scope.cleanUpTickIcons();
			scope.showProgressbar();			
			scope.resetProgressBar("0", taskListLength, 0 );
			
		};
		
		scope.cleanUpTickIcons = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "cleanUpTickIcons"));
			if(scope.openedTab == 'newTemplate') {
				for(key in scope.rows){
					if(scope.rows.hasOwnProperty(key)){
						if(scope.rows[key]){
							scope.rows[key].isChecked = false;
							scope.rows[key].isFailed = false;
						}
					}
				}
			} else {
				if(scope.selectedTemplateEntries.taskTemplateEntryList&&scope.selectedTemplateEntries.taskTemplateEntryList!=null){
					for(key in scope.selectedTemplateEntries.taskTemplateEntryList){
						if(scope.selectedTemplateEntries.taskTemplateEntryList.hasOwnProperty(key)){
							if(scope.selectedTemplateEntries.taskTemplateEntryList[key]){
								scope.selectedTemplateEntries.taskTemplateEntryList[key].isChecked=false;
								scope.selectedTemplateEntries.taskTemplateEntryList[key].isFailed=false;
							}
						}
					}
				}
			}
			scope.logger.info("Exiting from cleanUpTickIcons()");
		};
		scope.enableActionButtons = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "enableActionButtons"));
			// enable all action buttons like update, delete, start, save
			jQuery(".action-btn").removeClass("bc-button-disabled");
		};
		
		scope.disableActionButtons = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "disableActionButtons"));
			// disable all action buttons like update, delete, start, save
			jQuery(".action-btn").addClass("bc-button-disabled");
		};
		
		scope.resetProgressBar = function(minValue, maxValue, transitiongoal ) {
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "resetProgressBar"));
			jQuery('.progress .progress-bar').attr("aria-valuemin",minValue);
			jQuery('.progress .progress-bar').attr("aria-valuemax",maxValue);
			jQuery('.progress .progress-bar').attr("data-transitiongoal",transitiongoal);
			jQuery('.progress .progress-bar').progressbar({display_text: 'center', use_percentage: false, amount_format: function(p, t) {return MessageConstants.CREATED_TASK_INSTANCES + ' ' + p + ' of ' + t;}});
		};
		
		scope.initiatePolling = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "initiatePolling"));
			if(scope.groupTaskPollingEnabled==="true"){
				scope.pollStatus();
			}else{
				jQuery("#gtRefreshButton").attr("executionId",scope.executionId);
			}
		};
		
		scope.stopPolling = function (){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "stopPolling"));
			scope.pollingService.stopPolling(scope.executionId);
			
			// clear result from backend
			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CLEAR_RESULT_GROUP_TASK_CREATION.url));
			scope.restClient.invoke(REST_URLS.CLEAR_RESULT_GROUP_TASK_CREATION,
					function(response,status, headers, config,scope) { // success return
						scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.CLEAR_RESULT_GROUP_TASK_CREATION.url).replace("{1}", JSON.stringify(response)));
						setTimeout(function(){
							scope.enableActionButtons();
							scope.hideProgressbar();
							scope.cleanUpTickIcons();
						}, 1000);
					},function(error) { // error return
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.CLEAR_RESULT_GROUP_TASK_CREATION.url).replace("{1}", JSON.stringify(error)));
						setTimeout(function(){
							scope.enableActionButtons();
							scope.hideProgressbar();
							scope.cleanUpTickIcons();
						}, 1000);
					},"",null,scope,scope.executionId);
			
			
		};
		
		scope.pollStatus = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "pollStatus"));
			scope.pollingService.startPolling(scope.executionId, REST_URLS.POLL_RESULT_GROUP_TASK_CREATION, 2000, function(response, status, headers, config){
				var totalTaskInstances=0;;
				var currentTaskInstances=0;
				
				if(scope.openedTab == 'savedTemplates' && scope.selectedTemplateEntries&&scope.selectedTemplateEntries!=null){
					totalTaskInstances = scope.selectedTemplateEntries.taskTemplateEntryList.length;
					currentTaskInstances = response.groupTaskResultList.length;
					scope.resetProgressBar("0", totalTaskInstances, currentTaskInstances );
				
					for(key in response.groupTaskResultList){
	
						if(response.groupTaskResultList.hasOwnProperty(key)){
							if(response.groupTaskResultList[key]){
								var greenTickIndex = response.groupTaskResultList[key].index;
								var createdTaskId = response.groupTaskResultList[key].createdTaskId;
								if(createdTaskId==="failed"){
									scope.selectedTemplateEntries.taskTemplateEntryList[greenTickIndex].isFailed=true;
								}else{
									scope.selectedTemplateEntries.taskTemplateEntryList[greenTickIndex].isChecked=true;
								}
								
							}
						}
					}
					
				}
				if(scope.openedTab == 'newTemplate'){
					// group task are being created without template
						totalTaskInstances = scope.rows.length;
						currentTaskInstances = response.groupTaskResultList.length;
						
						scope.resetProgressBar("0", totalTaskInstances, currentTaskInstances );
					
						for(key in response.groupTaskResultList){
							if(response.groupTaskResultList.hasOwnProperty(key)){				
								if(scope.rows[key]){
									var greenTickIndex = response.groupTaskResultList[key].index;
									var createdTaskId = response.groupTaskResultList[key].createdTaskId; 
									if(createdTaskId==="failed"){
										scope.rows[greenTickIndex].isFailed=true;
									}else{
										scope.rows[greenTickIndex].isChecked=true;
									}
																		
								}
							}
						}
					}
					if(totalTaskInstances==currentTaskInstances){
						scope.stopPolling();						
					}
				
			},scope.executionId);
		};
		
		// Explicit refresh
		scope.getCurrentStatus=function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getCurrentStatus"));
			var executionId = jQuery("#gtRefreshButton").attr("executionId");
			
			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.POLL_RESULT_GROUP_TASK_CREATION.url));
			scope.restClient.invoke(REST_URLS.POLL_RESULT_GROUP_TASK_CREATION,
					function(response,status, headers, config) {
				scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.POLL_RESULT_GROUP_TASK_CREATION.url).replace("{1}", JSON.stringify(response)));
				var totalTaskInstances = 0;
				var currentTaskInstances = 0;
				
				if(scope.openedTab == 'savedTemplates' &&  scope.selectedTemplateEntries && scope.selectedTemplateEntries!=null){
					totalTaskInstances = scope.selectedTemplateEntries.taskTemplateEntryList.length;
					currentTaskInstances = response.groupTaskResultList.length;
					if(currentTaskInstances != 0){
						scope.resetProgressBar("0", totalTaskInstances, currentTaskInstances );
					}
					for(key in response.groupTaskResultList){
						if(response.groupTaskResultList.hasOwnProperty(key)){
							if(response.groupTaskResultList[key]){
								var greenTickIndex = response.groupTaskResultList[key].index;
								var createdTaskId = response.groupTaskResultList[key].createdTaskId;
								if(createdTaskId==="failed"){
									scope.selectedTemplateEntries.taskTemplateEntryList[greenTickIndex].isFailed=true;
								}else{
									scope.selectedTemplateEntries.taskTemplateEntryList[greenTickIndex].isChecked=true;
								}
							}
						}
					}
				}
				if(scope.openedTab == 'newTemplate'){
					// group task are being created without template
						totalTaskInstances = scope.rows.length;
						currentTaskInstances = response.groupTaskResultList.length;
						
						scope.resetProgressBar("0", totalTaskInstances, currentTaskInstances );
					
						for(var key in response.groupTaskResultList){
							if(response.groupTaskResultList.hasOwnProperty(key)){
								 
								if(scope.rows[key]){
									var greenTickIndex = response.groupTaskResultList[key].index;
									var createdTaskId = response.groupTaskResultList[key].createdTaskId;
									if(createdTaskId==="failed"){
										scope.rows[greenTickIndex].isFailed=true;
									}else{
										scope.rows[greenTickIndex].isChecked=true;
									}
																		
								}
							}
						}
					}
					if(totalTaskInstances==currentTaskInstances){
						// clear result from backend
						scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CLEAR_RESULT_GROUP_TASK_CREATION.url));
						scope.restClient.invoke(REST_URLS.CLEAR_RESULT_GROUP_TASK_CREATION,
								function(response,status, headers, config,scope) { // success return
									scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.CLEAR_RESULT_GROUP_TASK_CREATION.url).replace("{1}", JSON.stringify(response)));
									setTimeout(function(){
										scope.enableActionButtons();
										scope.hideProgressbar();
										scope.cleanUpTickIcons();
									}, 1000);
								},function(error) { // error return
									scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.CLEAR_RESULT_GROUP_TASK_CREATION.url).replace("{1}", JSON.stringify(error)));
									setTimeout(function(){
										scope.enableActionButtons();
										scope.hideProgressbar();
										scope.cleanUpTickIcons();
									}, 1000);
								},"",null,scope,scope.executionId);
						
					}
				
			}, 
			function(error) {
				scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.POLL_RESULT_GROUP_TASK_CREATION.url).replace("{1}", JSON.stringify(error)));
			},"",null,scope,executionId);
		};
		
		scope.hideProgressbar = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "hideProgressbar"));
			jQuery('.progress').hide();
			if(scope.groupTaskPollingEnabled==="false"){
				jQuery(".gt-progress-container .refresh-button").addClass("hide");
			}else{
				jQuery(".gt-progress-container .stop-button").addClass("hide");
			}
			scope.resetProgressBar("0",0,0);
		};
		
		scope.showProgressbar = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "showProgressbar"));
			if(scope.groupTaskPollingEnabled==="false"){
				jQuery(".gt-progress-container .refresh-button").removeClass("hide");
			}else{
				jQuery(".gt-progress-container .stop-button").removeClass("hide");
			}
			jQuery('.progress').show();
		};
		
		scope.getTasksDataForList = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTasksDataForList"));
			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CANDYBARS_GET.url));
			scope.restClient.invoke(REST_URLS.CANDYBARS_GET, function(response) {
				scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.CANDYBARS_GET.url).replace("{1}", JSON.stringify(response)));
				if(jQuery.isEmptyObject(response) || (response.processTypeCandybars == undefined && response.taskTypeCandybars == undefined)){
					var tasksList = [];
				}
				
				if(tasksList == undefined){
					var tasksList = [];
				}
				
				if(response.taskTypeCandybars != undefined){
					var taskTypeCandybars = response.taskTypeCandybars;
					for(var i=0;i<taskTypeCandybars.length;i++){
						tasksList[tasksList.length] = taskTypeCandybars[i].candybarType;
					}
				}
				_this.$scope.standaloneProcessTaskData = tasksList;
			}, function() {
				scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.CANDYBARS_GET.url).replace("{1}", JSON.stringify(" ")));
				scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.CANDYBARS_GET.url,"source":scope.instance});
			},"","","",CANDYBARTYPE_CONSTANTS.TASKTYPE);
		};
		
		
		scope.getTaskTemplateEntryList = function(tableElement) {
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTaskTemplateEntryList"));
			var taskInfo = new Array();
			tableElement.find(".bc-gt-taskInfo-tr").each(
					function() {
						var rowData = {};
						if (jQuery(this).find("td").length != 0) {

							rowData.index = jQuery(this).find(".bc-gt-name")
									.attr("taskEntryIndex");
							rowData.taskTypeId = jQuery(this).find(".bc-gt-taskType").val();
							rowData.name = jQuery(this).find(".bc-gt-name").val();
							rowData.priority = jQuery(this).find(".bc-gt-priority").val();

							var newDate = jQuery(this).find(".bc-gt-expiryDate").attr("value");
							if (newDate != "" && newDate != undefined) {
								newDate = newDate.substring(1, newDate.length - 1);
								rowData.expireDate = moment(newDate).format(
										"YYYY-MM-DDTHH:mm:ss.SSSZ");
							}

							var assignTo = jQuery(this).find(".bc-gt-assignTo")
									.find("input").val();
							if (assignTo != "") {
								var users = new Array();
								assignTo.split(',').each(function(element) {
									users.push(element);
								});
								rowData.assignTo = users;
							}
							
							var newScheduleDate = jQuery(this).find(".bc-gt-taskScheduleDate").attr("value");
							if (newScheduleDate != "" && newScheduleDate != undefined) {
								newScheduleDate = newScheduleDate.substring(1, newScheduleDate.length - 1);
								rowData.taskScheduleDate = moment(newScheduleDate).format(
										"YYYY-MM-DDTHH:mm:ss.SSSZ");
							}

							//rowData.queueTaskImmediate = jQuery(this).find(".bc-gt-queueStatus").is(":checked");
							rowData.queueTaskImmediate = true;
							rowData.isMandatory = jQuery(this).find(".bc-gt-isMandatory").is(":checked");
							rowData.description = jQuery(this).find(".bc-gt-description").val();
							taskInfo.push(rowData);
						}

					});

			return taskInfo;
		};
	},
	
});
ToDoController.$inject = [ '$scope' ,'RestServiceProvider','EventBus','$log','PollingService','PermissionService','$timeout', 'SharedService','PartialsLoaderService','UtilService','LocalizationService','GadgetService'];