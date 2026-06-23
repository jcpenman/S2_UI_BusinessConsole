
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var TaskInstanceCustomizationController = BaseController.extend({
	
	restClient : null,
	eventBus:null,

	/**
	 * Initialize Customization  Controller
	 * 
	 * @param $scope: current controller scope
	 * @param RestServiceProvider: provider for all REST based invocations
	 * @param EventBus: GlobalEventBus
	 */
	init : function(scope, RestServiceProvider,EventBus,CustomizationService,$log,permissionService, TaskService, TLMService,SharedService,PartialsLoaderService) {
		this._super(scope,EventBus,RestServiceProvider);
		scope.restClient = RestServiceProvider;
		scope.eventBus=EventBus;
		scope.$log = $log;
   	    scope.instance = "TaskInstanceCustomizationController";
   	    scope.sharedService = SharedService;
		scope.logger = scope.$log.getInstance(scope.instance, scope.sharedService.getLogLevel());
		scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
		scope.customizationService = CustomizationService;
		scope.permissionService = permissionService;
		scope.taskService = TaskService;
		scope.tlmService = TLMService;
		scope.partialsLoaderService = PartialsLoaderService;
		scope.canCustomizeBusinessConsole =false;
		
		scope.loadTaskTypesData = function(){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadTaskTypesData"));
			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CANDYBARS_GET.url));
			scope.restClient.invoke(REST_URLS.CANDYBARS_GET, function(response) {
				scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.CANDYBARS_GET.url).replace("{1}", JSON.stringify(response)));
				var tasksTypesData = [];
				if(response && response.taskTypeCandybars){
					var taskTypeCandybars = response.taskTypeCandybars;
					for(var i=0;i<taskTypeCandybars.length;i++){
						tasksTypesData.push({"taskTypeId" : taskTypeCandybars[i].candybarType.taskTypeID, "taskTypeName" : taskTypeCandybars[i].candybarType.taskTypeName});
					}
				}
				scope.QuickLinksTaskTypesData = tasksTypesData;
			}, function() {
				scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.CANDYBARS_GET.url).replace("{1}", JSON.stringify(response)));
				scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR +  REST_URLS.CANDYBARS_GET.url,"source":scope.instance});
			},"","","",CANDYBARTYPE_CONSTANTS.TASKTYPE);
			scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","loadTaskTypesData"));
		};
								
		scope.getAllColumnsForTask = function(taskTypeId){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getAllColumnsForTask"));
			if(!scope.taskService.taskBusinessDataExists(taskTypeId))
				scope.loadAllColumnsForTask(taskTypeId);
			else{
				scope.QuickLinksTaskTypesColumnData = scope.taskService.taskBusinessDataColumns[taskTypeId];
				scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.UPDATE_QUICKLINKS_COLUMN_SELECTION));
				scope.eventBus.fireEvent(EventConstants.UPDATE_QUICKLINKS_COLUMN_SELECTION+"_"+taskTypeId,taskTypeId);
			}
			scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getAllColumnsForTask"));
		};
										
		scope.loadAllColumnsForTask = function(taskTypeId){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadAllColumnsForTask"));
			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_INDEX_FIELDS_GET.url));
			scope.restClient.invoke(REST_URLS.TASK_INDEX_FIELDS_GET, function(response,status, headers, config,scope) {
				scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.TASK_INDEX_FIELDS_GET.url).replace("{1}", JSON.stringify(response)));
				var allColumns = {};
				var columns = [];
				for(var i in scope.tlmService.tlmColumnsList){
					if(scope.tlmService.tlmColumnsList.hasOwnProperty(i)){
						if(scope.tlmService.tlmColumnListMap[scope.tlmService.tlmColumnsList[i]]){
							var fieldName = scope.tlmService.tlmColumnListMap[scope.tlmService.tlmColumnsList[i]].columnName;
							var fieldValue = scope.tlmService.tlmColumnListMap[scope.tlmService.tlmColumnsList[i]].fieldName;
							columns.push({"fieldName" : fieldName, "fieldValue" : fieldValue});
						}
					}
				}
				allColumns["taskInfoColumns"] = columns ;
				columns = [];
				if(!response)
					response = {};
				if(response.taskBusinessDataField && response.taskBusinessDataField.constructor == Array){
					for(var i in response.taskBusinessDataField){
						if(response.taskBusinessDataField.hasOwnProperty(i)){
							columns.push({"fieldName" : 
								response.taskBusinessDataField[i].displayFieldName,"fieldValue" :	response.taskBusinessDataField[i].displayFieldName});
						}
					}
				}else if(response.taskBusinessDataField && response.taskBusinessDataField.constructor == Object){
					columns.push({"fieldName" : 
						response.taskBusinessDataField.displayFieldName,"fieldValue" :	response.taskBusinessDataField.displayFieldName});
				}
				allColumns["businessDataColumns"] = columns ;
				scope.taskService.addTaskBusinessDataDetails(taskTypeId, allColumns);
				scope.QuickLinksTaskTypesColumnData = allColumns;
				scope.eventBus.fireEvent(EventConstants.UPDATE_QUICKLINKS_COLUMN_SELECTION+"_"+taskTypeId,taskTypeId);
				
			}, function(response,status, headers, config,scope) {
				scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.TASK_INDEX_FIELDS_GET.url).replace("{1}", JSON.stringify(response)));
				scope.tlmService.updateBusinessDataColumns(taskTypeId,null);
				scope.updateBusinessDataColumnsInRoot(null);
			},"","",scope,taskTypeId);
			scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","loadAllColumnsForTask"));
		};
								
			
		scope.saveQlickLinksPreferences = function(selectedColumns, columnNames, dataToSave) {
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","saveQlickLinksPreferences"));
			
			if (!scope.qlProcessTasksColumns)
				scope.qlProcessTasksColumns = {};

			scope.qlProcessTasksColumns["selectedColumns"] = {};
			for ( var i in selectedColumns) {
				if (selectedColumns.hasOwnProperty(i)) {
					scope.qlProcessTasksColumns.selectedColumns[i] = selectedColumns[i];
				}
			}
			scope.qlProcessTasksColumns["columnsNames"] = {};
			for ( var i in columnNames) {
				if (columnNames.hasOwnProperty(i)) {
					scope.qlProcessTasksColumns.columnsNames[i] = columnNames[i];
				}
			}

			for ( var i in dataToSave) {
				if (dataToSave.hasOwnProperty(i)) {
					scope.qlProcessTasksColumns[i] = dataToSave[i];
				}
			}

			scope.userPreferences.qlProcessTasksColumns = JSON.stringify(scope.qlProcessTasksColumns);
			scope.updatePreferences(undefined, false);
			scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","saveQlickLinksPreferences"));
		};
			
		scope.loadQuickLinksPreferences = function() {
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadQuickLinksPreferences"));
			if (scope.userPreferences && scope.userPreferences.qlProcessTasksColumns)
				scope.qlProcessTasksColumns = JSON.parse(scope.userPreferences.qlProcessTasksColumns);
			else
				scope.qlProcessTasksColumns = {};
			scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","loadQuickLinksPreferences"));
		};
	
		
		
		scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
	},
	
	/**
     *@Override
     */ 
	defineListeners:function(){
		this._super();
		this.eventBus.addEventListener(EventConstants.GLOBAL_PERMISSION_LOADED,this._handleEvents.bind(this));
		this.eventBus.addEventListener("TASK_INSTANCE_CUSTOMIZATION_EVENT_LOADED",this._handleEvents.bind(this));
	},
	
	defineScope : function() {
		this.$scope.instance = "TaskInstanceCustomizationController";
		this.$scope.pageSize=10;
		
	},
	
	_handleEvents:function(eventType,payload,context){
		switch(eventType){
		case EventConstants.GLOBAL_PERMISSION_LOADED:
			this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.GLOBAL_PERMISSION_LOADED));
			if(this.$scope.permissionService){
				this.$scope.canCustomizeBusinessConsole = this.$scope.permissionService.globalPermissions.canCustomizeBusinessConsole;
			}else{
				this.$scope.canCustomizeBusinessConsole =false;
			}
			break;
		case "TASK_INSTANCE_CUSTOMIZATION_EVENT_LOADED":
			this.$scope.registerTaskInstanceCustomizationEvents();
			break;
		}
	},
	destroy : function(event) {
		this.eventBus.removeEventListener("TASK_INSTANCE_CUSTOMIZATION_EVENT_LOADED",this._handleEvents.bind(this));
		this.$scope.$on('$destroy', this.destroy.bind(this));
	},
	

	
	
});
TaskInstanceCustomizationController.$inject = [ '$scope', 'RestServiceProvider','EventBus','CustomizationService','$log','PermissionService','TaskService','TLMService','SharedService','PartialsLoaderService'];