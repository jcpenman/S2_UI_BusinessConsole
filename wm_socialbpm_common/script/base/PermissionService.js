// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

/*
 * Copyright (c) 1996-2016 Software AG,
 *
 * Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA,
 * and/or its subsidiaries and/or its affiliates and/or their licensors.
 * Use, reproduction, transfer, publication or disclosure is prohibited
 * except as specifically provided for in your License Agreement with
 * Software AG.
 */
var PermissionService = Classes.extend({

	currentUser : new String,
	
	globalPermissions:new Object,
	
	taskTypePermissions :new Object(),
	
	caseTypePermissions : new Object(),
	
	globalPermissionLoaded:false,
	/**
	 * loadCaseTypePermissions
	 * Loads Permissions from REST service into model
 	 */ 
	loadCaseTypePermissions:function(permissionObject){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadCaseTypePermissions()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "permissionObject").replace("{1}",JSON.stringify(permissionObject)));
		if(this.caseTypePermissions ==null){
			this.caseTypePermissions = new Object();
		}
		
		for(var caseTypeId in permissionObject){
			if(permissionObject.hasOwnProperty(caseTypeId)){
				var permission = permissionObject[caseTypeId];
				if(permission.constructor == String){
					this.caseTypePermissions[caseTypeId] = JSON.parse(permission);
				}else{
					this.caseTypePermissions[caseTypeId] = permission;
				}
			}
		}
	},
	
	/**
	 * getCaseTypePermissions(caseTypeId)
	 * Provides Permission Object for specified case types
 	 */ 
	getCaseTypePermissions:function(caseTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCaseTypePermissions()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "caseTypeId").replace("{1}", caseTypeId));
		for(var i in this.caseTypePermissions){
			if(this.caseTypePermissions.hasOwnProperty(i)){
				if(this.caseTypePermissions.hasOwnProperty(i) && i==caseTypeId){
					return this.caseTypePermissions[i];
				}
			}
		}	
	},
	
	/**
	 * loadTaskTypePermissions
	 * Loads Permissions from REST service into model
 	 */ 
	loadTaskTypePermissions:function(permissionsObject){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadTaskTypePermissions()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "permissionsObject").replace("{1}",JSON.stringify(permissionsObject)));
		if(this.taskTypePermissions==null){
			this.taskTypePermissions=new Object();
		}
		for(var taskTypeId in permissionsObject){
			if(permissionsObject.hasOwnProperty(taskTypeId)){
				var permission = permissionsObject[taskTypeId];
				this.taskTypePermissions[taskTypeId]= permission;
			}
		}
	},
	/**
	 * getTaskTypePermissions(taskTypeId)
	 * Provides Permission Object for specified task types
 	 */ 
	getTaskTypePermissions:function(taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTaskTypePermissions()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}", taskTypeId));
		for(var i in this.taskTypePermissions){
			if(this.taskTypePermissions.hasOwnProperty(i)){
				if(this.taskTypePermissions.hasOwnProperty(i) && i==taskTypeId){
					return this.taskTypePermissions[i];
				}
			}
		}	
	},
	
	getCurrentUser : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCurrentUser()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "user").replace("{1}", this.currentUser));
		return this.currentUser;
	},
	
	setCurrentUser: function(user){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setCurrentUser()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "user").replace("{1}", user));
		this.currentUser  = user;
	},
	
	loadGlobalPermissions:function(globalPermission){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadGlobalPermissions()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "globalPermission").replace("{1}",JSON.stringify(globalPermission)));
		this.globalPermissions = globalPermission;
		this.globalPermissionLoaded = true;
	},
	canAccessTLM:function(){
		return this.globalPermissions["tlmViewPrivilege"];
	},
	canAccessInbox:function(){
		return this.globalPermissions["inboxViewPrivilege"];
	},
	
	
	initTaskTypePermission:function($scope,taskTypeId,source){
		var _this = this;
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initTaskTypePermission()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}", taskTypeId));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}", source));
		$scope.permissionService.setCurrentUser(this.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CUURENT_USER_ID));
		if(typeof this.getTaskTypePermissions(taskTypeId) =="undefined"){//dont load a permission twice
			_this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url));
			$scope.restClient.invoke(REST_URLS.USER_FUNCTIONAL_PRIVILEGES,function(response, status, headers,config, $scope) {
						_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
				        if(TESource === "IS")
				        	response=JSON.parse(response.permissions);						
						$scope.permissionService.loadTaskTypePermissions(response)
						$scope.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED + '_' + $scope.uuid,taskTypeId,source);
					},function(response, status, headers,config, $scope) {
						_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
						if(!$scope.$$phase) {
						 	$scope.$digest();
						}
						_this.partialsLoaderService.launchAlertBox(alertMessage);
					}, "",{"ids" : taskTypeId}, $scope);
		}else{
			_this.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.TASK_TYPE_PERMISSION_LOADED).replace("{1}", taskTypeId));
			$scope.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED + '_' + $scope.uuid,taskTypeId,source);
		}
	},
	
	getGlobalPermissions : function(){
		return this.globalPermissions;
	},
	
	initializeGlobalPermissions : function() {
		var _this = this;
		_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initializeGlobalPermissions()"));
		if(!_this.globalPermissionLoaded){
			//Need to make the REST Call to initialize Global Permissions
			this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_ACCESS_PRIVILEGES.url));
			this.restClient.invoke(REST_URLS.USER_ACCESS_PRIVILEGES, function(response) {
				_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.USER_ACCESS_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
				_this.loadGlobalPermissions(response);
				_this.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.GLOBAL_PERMISSION_LOADED));
				_this.eventBus.fireEvent(EventConstants.GLOBAL_PERMISSION_LOADED);
			}, function(response) {
				_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.USER_ACCESS_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.USER_ACCESS_PRIVILEGES.url});
			});
		}
	},
	
	
});
/**
 * Permission Service Provider 
 * 
 * */

(function (){

	var PermissionServiceProvider = Classes.extend({

		instance: new PermissionService(),
		/**
    	 * Initialize and configure PermissionService
    	 * @return PermissionService
     	*/ 
		$get:['RestServiceProvider','EventBus','RootService','UtilService','SharedService','$log','PartialsLoaderService',function(RestClient,EventBus,RootService,UtilService,SharedService,$log,PartialsLoaderService){
			this.instance.rootService = RootService;
			this.instance.utilService = UtilService;
			this.instance.restClient = RestClient;
			this.instance.eventBus = EventBus;
			this.instance.$log = $log;
			this.instance.partialsLoaderService = PartialsLoaderService;
			this.instance.sharedService = SharedService;
			this.instance.logger = this.instance.$log.getInstance("PermissionService", this.instance.sharedService.getLogLevel()); 
			return this.instance;
		}]
	});

	angular.module('SBPM.PermissionService',[])
		.provider('PermissionService',PermissionServiceProvider);
}());
