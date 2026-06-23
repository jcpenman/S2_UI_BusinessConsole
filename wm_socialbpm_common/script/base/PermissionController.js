// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var PermissionController = BaseController.extend({
	
	restClient : null,
	eventBus:null,
	rootScope:null,
	permissionService:null,

	/**
	 * Initialize Permission Controller
	 * 
	 * @param scope: current controller scope
	 * @param RootScope: root scope. This is used to set the permissions 
	 * at global level so that it can be accesses by all modules
	 * 
	 * @param RestServiceProvider: provider for all REST based invocations
	 * @param EventBus: GlobalEventBus
	 */
	init : function(scope,RootScope,RestServiceProvider,EventBus,permissionService,TLMService,$log,SharedService,PartialsLoaderService) {
		this._super(scope,EventBus,RestServiceProvider);
		this.restClient = RestServiceProvider;
		this.eventBus=EventBus;
		this.rootScope=RootScope;
		this.$scope.tlmService = TLMService;
		scope.$log = $log;
		scope.sharedService = SharedService;
		scope.partialsLoaderService = PartialsLoaderService;
   	    scope.instance = "PermissionController";
		scope.logger = scope.$log.getInstance(scope.instance, scope.sharedService.getLogLevel());
		scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
		this.initializeGlobalPermissions(this.eventBus,this.$scope,permissionService);
		//
		this.$scope.getTaskTypePermission=function(taskTypeId,source,uuid){
			var scope = this.scope;
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTaskTypePermission"));
			if(typeof permissionService.getTaskTypePermissions(taskTypeId) =="undefined"){//dont load a permission twice
				scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url));
				this.restClient
				.invoke(REST_URLS.USER_FUNCTIONAL_PRIVILEGES,
						function(response, status, headers,
								config, $scope) {
					        scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
					        if(TESource === "IS")
					        	response=JSON.parse(response.permissions);
							permissionService.loadTaskTypePermissions(response);
							
							if(scope.selectedTaskTypeId==taskTypeId && scope.tlmService.tlmStates[taskTypeId+"_"+uuid]['openState'] == false){
								scope.selectedTaskTypeId=null;
								scope.eventBus.fireEvent(EventConstants.COLLAPSE_TLM,taskTypeId,scope);
								return;
							}							
							if(source==null||typeof scope=="undefined"){
								$scope.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED,taskTypeId,TLMSourceConstants.TLM_TASKTYPE);
							}else if(typeof source !="undefined" && source == SourceConstants.CANDY_BAR_CLICK){
								//$scope.eventBus.fireEvent(EventConstants.SHOW_KEYLINKS,"",source);
								$scope.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED,taskTypeId,TLMSourceConstants.KL_TASKTYPE);
							}else{
								$scope.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED,taskTypeId,source);
							}	
						},
						function(response, status, headers,
								config, $scope) {
							scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
							if(!scope.$$phase) {
							 	scope.$digest();
							}
							scope.partialsLoaderService.launchAlertBox(response);
						}, "",{
							"ids" : taskTypeId
						}, scope);
			}
			
			else if(scope.selectedTaskTypeId==null){// this can happen when  navigating to inbox and coming back to WHN
				if(source==null||typeof scope=="undefined"){
					scope.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED,taskTypeId,TLMSourceConstants.TLM_TASKTYPE);
				}else if(typeof source !="undefined" && source == SourceConstants.CANDY_BAR_CLICK){
					//scope.eventBus.fireEvent(EventConstants.SHOW_KEYLINKS,"",source);
					scope.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED,taskTypeId,TLMSourceConstants.KL_TASKTYPE);
				}else{
					scope.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED,taskTypeId,source);
				}
			}
			else{
				
				if(scope.selectedTaskTypeId==taskTypeId && scope.tlmService.tlmStates[taskTypeId+"_"+uuid]['openState'] == false){
					scope.selectedTaskTypeId=null;
					scope.setSelectedTaskTypeId(null);
					if(source == TLMSourceConstants.TLM_PROCESSTYPE){
						scope.eventBus.fireEvent(EventConstants.COLLAPSE_PROCESS_TYPE_TLM,taskTypeId,scope);
					}else{
						scope.eventBus.fireEvent(EventConstants.COLLAPSE_TLM,taskTypeId,scope);
					}
					return;
				}
				if(source==null||typeof scope=="undefined"){
					scope.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED,taskTypeId,TLMSourceConstants.TLM_TASKTYPE);
				}else{
					scope.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED,taskTypeId,source);
				}
			}
			scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTaskTypePermission"));
		},
		
		//Get permissions before populating the CLM. Ignoring the permission checks until BC and AA user management is unified.
		this.$scope.getCaseTypePermission=function(caseTypeId,caseTypeName,callback,uuid, source){
			var scope = this.scope;
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCaseTypePermission"));
			scope.setSelectedCaseTypeName(caseTypeName);
						
			if(typeof permissionService.getCaseTypePermissions(caseTypeId) =="undefined"){//dont load a permission twice
				scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CASE_PERMISSION.url));
				this.restClient
				.invoke(REST_URLS.CASE_PERMISSION,
						function(response, status, headers,
								config, $scope) {
							scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.CASE_PERMISSION.url).replace("{1}", JSON.stringify(response)));
							permissionService.loadCaseTypePermissions(response);
							
							if(callback){
								callback(uuid,caseTypeId);
							}else{
								if(scope.selectedCaseTypeId==caseTypeId){
									scope.selectedCaseTypeId=null;
									scope.eventBus.fireEvent(EventConstants.COLLAPSE_TLM,caseTypeId,scope);
									return;
								}							
								if(source==null||typeof scope=="undefined"){
									$scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,caseTypeId,CLMSourceConstants.CLM_CASETYPE);
								}else if(typeof source !="undefined" && source == SourceConstants.CANDY_BAR_CLICK){
									//$scope.eventBus.fireEvent(EventConstants.SHOW_KEYLINKS,"",source);
									$scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,taskTypeId,CLMSourceConstants.KL_CASETYPE);
								}else{
									$scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,taskTypeId,source);
								}
							}
							
							
						},
						function(response, status, headers,
								config, $scope) {
							scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.CASE_PERMISSION.url).replace("{1}", JSON.stringify(response)));
							if(!scope.$$phase) {
							 	scope.$digest();
							}
							scope.partialsLoaderService.launchAlertBox(response);
						}, "",{
							"ids" : caseTypeId
						}, scope);
			}else if(scope.selectedCaseTypeId==null){// this can happen when  navigating to inbox and coming back to WHN
				if(source==null||typeof scope=="undefined"){
					scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,caseTypeId,CLMSourceConstants.CLM_CASETYPE);
				}else if(typeof source !="undefined" && source == SourceConstants.CANDY_BAR_CLICK){
					//scope.eventBus.fireEvent(EventConstants.SHOW_KEYLINKS,"",source);
					scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,caseTypeId,CLMSourceConstants.KL_CASETYPE);
				}else{
					scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,caseTypeId,source);
				}
			}else{
				
				if(scope.selectedCaseTypeId==caseTypeId){
						scope.selectedCaseTypeId=null;
						scope.eventBus.fireEvent(EventConstants.COLLAPSE_TLM,caseTypeId,scope);
						return;
				}
				 
				if(source==null||typeof scope=="undefined"){
					scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,caseTypeId,CLMSourceConstants.CLM_CASETYPE);
				}else{
					scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,caseTypeId,source);
				}
			}
			scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getCaseTypePermission"));
		},
		
		this.$scope.showHideActionsMenuWithPermissions=function(taskId,taskTypeId,uuid,source){
			var scope= this.scope;
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","showHideActionsMenuWithPermissions"));
			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url));
			this.restClient
			.invoke(REST_URLS.USER_FUNCTIONAL_PRIVILEGES,
					function(response, status, headers,
							config, $scope) {
				            scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
							permissionService.loadTaskTypePermissions(response);
							var payLoad={};
							payLoad.taskTypeId=taskTypeId;
							payLoad.taskId=taskId;
							payLoad.source=source;
							payLoad.uuid=uuid;
							payLoad.canRemoveDelegation=
							scope.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED_FOR_TASK_ACTION,payLoad);
					},
					function(response, status, headers,
							config, $scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
						alert(response);
					}, "",{
						"ids" : taskTypeId
					}, scope);
			scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","showHideActionsMenuWithPermissions"));
		}
		scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
	},
	
	/**
     *@Override
     */ 
	defineListeners:function(){
		this._super();
		this.eventBus.addEventListener(EventConstants.LOAD_TASK_TYPE_PERMISSION_MYINBOX,this._handleEvents.bind(this));
	},
	
	defineScope : function() {
		this.$scope.instance = "PermissionController";
		this.$scope.restClient= this.restClient;
		this.$scope.eventBus= this.eventBus;
		this.$scope.scope=this.$scope;
		this.$scope.permissionService= this.permissionService;
	},
	destroy : function(event) {
		this.eventBus.removeEventListener(EventConstants.LOAD_TASK_TYPE_PERMISSION_MYINBOX,this._handleEvents.bind(this));
	},
	
	_handleEvents:function(eventType,payload,context){
		switch(eventType){
		case EventConstants.LOAD_TASK_TYPE_PERMISSION_MYINBOX:
			
			var taskTypeId=payload;
			var scope=context;
			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url));
			this.restClient.invoke(REST_URLS.USER_FUNCTIONAL_PRIVILEGES,
					function(response, status, headers,
							config, $scope) {
				        scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
						scope.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_MYINBOX_LOADED,response,scope);
					},
					function(response, status, headers,
							config, $scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
						console.log(response);
						scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url,"source":scope.instance});
					}, "",{
						"ids" : taskTypeId
					}, scope);
			break;	
		}
	},
	
	initializeGlobalPermissions : function(eventBus,$scope,permissionService) {
		var scope= this.$scope;
		scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initializeGlobalPermissions"));
		//Need to make the REST Call to initialize Global Permissions
		scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_ACCESS_PRIVILEGES.url));
		if(TEUrl != ""){
			REST_URLS.USER_ACCESS_PRIVILEGES.serverType = SERVER_TYPES.TE; // Changing the server type for permissions if Task Engine URL Configured
		}
		this.restClient.invoke(REST_URLS.USER_ACCESS_PRIVILEGES, function(response) {
			//RESPONSE Callback
			scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.USER_ACCESS_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
			//Parse Permissions Object	
			permissionService.loadGlobalPermissions(response);
			eventBus.fireEvent(EventConstants.GLOBAL_PERMISSION_LOADED);
			
			//Global Activity Stream.
			if(!permissionService.globalPermissions.tlmViewPrivilege){
				$scope.showNoDataMsgForTasks = true;
				$scope.showNoData(PanelConstants.WHN_ACTIVITY_STREAM,MessageConstants.NO_PERMISSION_ACTIVITY_STREAM);
				jQuery(".loader-img").hide();
				jQuery("#taskCommentMoreButton").hide();
				jQuery("#stream_editor_box_container").hide();		
				return;
			}			
		}, function(response) {
			scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.USER_ACCESS_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
			eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.USER_ACCESS_PRIVILEGES.url,"source":scope.instance});
		});
		scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initializeGlobalPermissions"));
	}
});
PermissionController.$inject = [ '$scope','$rootScope','RestServiceProvider','EventBus','PermissionService','TLMService','$log','SharedService','PartialsLoaderService' ];