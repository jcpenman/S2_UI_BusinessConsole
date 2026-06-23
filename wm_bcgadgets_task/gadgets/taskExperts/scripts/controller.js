// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
* taskExperts
* 
* This function provides an AngularJS Controller for the gadget. It should contain the business logic to control the flow of the data in the gadget. 
* Refer to https://docs.angularjs.org/guide/controller
*/
     var taskExperts_4C99F025_0098_1034_B712_1_Controller = BaseController.extend({
       /** Constructor function to handle the initialization of the controller. 
       */
       init : function($scope, restClient,eventBus,$log,config,RootService,GadgetService,LocalizationService,SharedService,PartialsLoaderService, PermissionService) {
	       try{
	                /*
	                * Initialize the BaseController with the $scope, eventBus and restClient object 
	                */
	    	      if(config && config.params && config.params.uuid){
	    	    	  this.uuid = config.params.uuid;
	    	      }else {
	    	    	  this.uuid = RootService.generateUUID();
	    	      }	    	   
					this._super($scope,eventBus,restClient);
					this.$scope.config = config;
					this.$scope.restClient = restClient;
					this.$scope.eventBus = eventBus;
					this.$scope.uuid = this.uuid;
					
					this.$scope.rootService = RootService;
					this.$scope.gadgetService = GadgetService;
					this.$scope.permissionService = PermissionService;
					this.$scope.permissions = {};
						
					this.$scope.expertPageNumber = 1;
					this.$scope.expertPageSize = 4;
					this.$scope.expertCount = 0;
					this.$scope.fromTaskDetailsPage = false;
						
					this.$scope.selectedTaskTypeName = "";
					this.$scope.headerPanelText = HeaderConstants.EXPERTS_PANEL_HEADER;
					
					this.$scope.panelSubHeaderText = "";
					this.$scope.currentTimeMills = new Date();
					this.$scope.profilePicMap = new Array();
					this.$scope.highestRatingVal = 0;
					
					this.$scope.noDataMesssage = new Object();
					
					this.$scope.sharedService = SharedService;
					this.$scope.partialsLoaderService = PartialsLoaderService;
					this.$scope.$log = $log;
					this.$scope.isGadgetLoadingError = false;
		      		this.$scope.instance = "taskExperts_4C99F025_0098_1034_B712_1_Controller";
		      		this.$scope.logger = this.$scope.$log.getInstance(this.$scope.instance, this.$scope.sharedService.getLogLevel());
		      		this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
					// show rating
					this.$scope.showRating = false;
					
					if(config.params.taskId != ""){
						this.$scope.loadPermissions(config.params.taskId);
					}
					
					if(this.$scope.validateConfig(config,"TASK_NAME")){
						this.$scope.getPreferences();
						this.$scope.loadExpertPanelforNewTaskType(config.params.taskTypeName);
					}else if(this.$scope.validateConfig(config,"TASK_ID")){
						this.$scope.getPreferences();
						this.$scope.loadExpertPanelforTaskId(config.params.taskId,this.$scope.expertPageNumber,this.$scope.expertPageSize);
						//this.$scope.getTaskTypeName(config.params.taskId,"TASK_ID");
					}else{
						this.$scope.panelSubHeaderText='';
						this.$scope.showNoData(PanelConstants.WHN_ACTIVE_EXPERTS,MessageConstants.NO_DATA_AVAILABLE);
					}
					
					this.$scope.$on("localizeResourcesUpdated", function(event,object){
						$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED + "localizeResourcesUpdated");
		    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
		    		});
		    		
		    		if(LocalizationService.dictionary){
		    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
		    		}
		    		
					this.$scope.loadAllTaskName();
					  /* Initialize scope functions here, if required.
					  */
					  //this.$scope.restInvocation();
					this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
	              
          }catch(exception){
        	  console.error("Gadget Exception in init block of taskExperts_4C99F025_0098_1034_B712_1_Controller: "+exception);
          }
              
       },
       
       defineListeners:function(){
	   		this._super();
			this.eventBus.addEventListener(EventConstants.TASK_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
			this.eventBus.addEventListener(EventConstants.TASK_ENDORSE_SUCCESSFUL,this._handleEvents.bind(this));
			this.eventBus.addEventListener(EventConstants.LOAD_EXPERTSPANEL,this._handleEvents.bind(this));
			this.eventBus.addEventListener(EventConstants.TASK_TYPE_PERMISSION_LOADED + '_'+ this.uuid ,this._handleEvents.bind(this));
       },
       
       destroy : function(event) {
	    	this.$scope.$on('$destroy', this.destroy.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.TASK_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.TASK_ENDORSE_SUCCESSFUL,this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.LOAD_EXPERTSPANEL,this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.TASK_TYPE_PERMISSION_LOADED + '_' + this.uuid,this._handleEvents.bind(this));
       },
       
       _handleEvents:function(eventType,payload,context){
			switch(eventType){ 
				case EventConstants.TASK_DETAILS_DASHBOARD_LOADED: 
					this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.TASK_DETAILS_DASHBOARD_LOADED));
					this.$scope.getPreferences();
					this.$scope.config.params.taskId = payload.instanceId;
					this.$scope.loadExpertPanelforTaskId(this.$scope.config.params.taskId,this.$scope.expertPageNumber,this.$scope.expertPageSize);
					break;
				case EventConstants.TASK_ENDORSE_SUCCESSFUL:
					this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.TASK_ENDORSE_SUCCESSFUL));
					if(this.$scope.validateConfig(this.$scope.config,"TASK_ID") && this.$scope.config.params.taskId == payload.taskId){
						this.$scope.getPreferences();
						this.$scope.loadExpertPanelforTaskId(this.$scope.config.params.taskId,this.$scope.expertPageNumber,this.$scope.expertPageSize);
					}
					break;
				case EventConstants.LOAD_EXPERTSPANEL:
					this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.LOAD_EXPERTSPANEL));
					this.$scope.isGadgetLoadingError = false;
					this.$scope.getPreferences();
					this.$scope.loadExpertPanelforNewTaskType(payload);
					break;
				case EventConstants.TASK_TYPE_PERMISSION_LOADED + '_'+ this.uuid:
					this.$scope.permissions.canAssign = this.$scope.permissionService.getTaskTypePermissions(payload).assign;
					this.$scope.permissions.canDelegate = this.$scope.permissionService.getTaskTypePermissions(payload).assign;	
					break;					
			} 
       },
       
       defineScope : function() {
	       try{
		   		var _this = this;
		   		
				this.$scope.validateConfig = function(config,type){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "config.params.taskId").replace("{1}",config.params.taskId));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "config.params.tagList").replace("{1}",config.params.tagList));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "type").replace("{1}",type));
					switch (type){
					case "TASK_ID":
						if(isEmptyValue(config.params.taskId)){
							_this.$scope.isGadgetLoadingError = true;
							return false;
						}else {
							_this.$scope.isGadgetLoadingError = false;
							return true;
						}
						break;
					case "TASK_NAME" :
						if(isEmptyValue(config.params.tagList)){
							_this.$scope.isGadgetLoadingError = true;
							return false;
						}else {
							_this.$scope.isGadgetLoadingError = false;
							return true;
						}
						break;
					}
				};
				
				this.$scope.getPreferences = function(){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getPreferences"));
					var userPreferenceInput = [];
					
					userPreferenceInput.push({"preferenceName" : "NotshowEndorsements","preferenceType" : "sbpmPreferences"});
					
					var data = {"userPreferenceInput" : userPreferenceInput};
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url));
					_this.restClient.invoke(REST_URLS.GET_MULTIPLE_USER_PREFRENECES,function(response){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
						if(response){
							if(!_this.$scope.userPreferences){
								_this.$scope.userPreferences = {};
							}
							_this.$scope.userPreferences.NotshowEndorsements = response.NotshowEndorsements[0];
							if(_this.$scope.userPreferences.NotshowEndorsements == "true" || _this.$scope.userPreferences.NotshowEndorsements == true){
								_this.$scope.showRating = false;
							}else{
								_this.$scope.showRating = true;
							}
						}
						
					},function(response){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.GET_USER_PREFERENCES.url,"source":_this.$scope.instance});
					},PARAM_CONSTANTS.EMPTY,data,PARAM_CONSTANTS.EMPTY);
				};
				
				this.$scope.loadPermissions = function(taskId){
					this.restClient.invoke(REST_URLS.TASK_DETAILS, function(response) {	
						var taskTypeId = response.taskTypeId;
						_this.$scope.fromTaskDetailsPage = true;
						_this.$scope.permissionService.initTaskTypePermission(_this.$scope, taskTypeId);
					},function(error) {
						_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":error,"source":_this.$scope.instance});
					}, JS.NULL, JS.NULL, JS.NULL, taskId);
				};
				
				this.$scope.getParameterObject = function(pageNum, pageSize){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getParameterObject"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNum").replace("{1}", pageNum));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}", pageSize));
					
					var parameters = new Array();
					parameters.push({name:"taskTypeName",value:_this.$scope.selectedTaskTypeName});
					if(!isEmptyValue(_this.$scope.config.params.tagList)){
						parameters.push({name:"tagList",value:_this.$scope.config.params.tagList});
					} 
					
					if(pageSize!=0 && pageNum!=0){
						parameters.push({name:"expertPageNumber",value:pageNum});
						parameters.push({name:"expertPageSize",value:pageSize});
					}
					
					return(parameters);
				};
				
				this.$scope.getParameterObjectForPagination = function(pageNum,pageSize){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getParameterObjectForPagination"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNum").replace("{1}", pageNum));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}", pageSize));
					var parameters = new Array();
					if(pageSize!=0 && pageNum!=0){
						parameters.push({name:"expertPageNumber",value:pageNum});
						parameters.push({name:"expertPageSize",value:pageSize});
					}
					return parameters;
				};
				
				this.$scope.getUserProfilePicURL = function(userId) {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getUserProfilePicURL"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "userId").replace("{1}", userId));
					if (!(_this.$scope.profilePicMap != null && _this.$scope.profilePicMap.userId)) {
						_this.$scope.profilePicMap[userId] = REST_URLS.PROFILE_PIC_GET.url 	+ "/" + userId;
					}
				};
				
				this.$scope.getTaskTypeExperts = function(parameters){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getUserProfilePicURL"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "parameters").replace("{1}", JSON.stringify(parameters)));
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_TYPE_GUIDANCE_DATA_BYPAGE.url));
					_this.restClient.invoke(REST_URLS.TASK_TYPE_GUIDANCE_DATA_BYPAGE, function(response) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_TYPE_GUIDANCE_DATA_BYPAGE.url).replace("{1}", JSON.stringify(response)));
						if(response.expertList != undefined ){
							if(_this.$scope.expertPageNumber==1){
								_this.$scope.taskTypeExpertList =  response.expertList;
								_this.$scope.highestRatingVal = _this.$scope.taskTypeExpertList[0].rating;
								_this.$scope.showNoData(PanelConstants.WHN_ACTIVE_EXPERTS, '');
							}else{
								for(var i=0;i<response.expertList.length;i++){
									_this.$scope.taskTypeExpertList.push(response.expertList[i]);
								}
							}
						}else{
							if(_this.$scope.expertPageNumber==1){
								_this.$scope.taskTypeExpertList =  response.expertList;
								_this.$scope.showNoData(PanelConstants.WHN_ACTIVE_EXPERTS,MessageConstants.NO_DATA_AVAILABLE);
							}
						}
						jQuery(".loader-img").hide();	
					}, function() {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_TYPE_GUIDANCE_DATA_BYPAGE.url).replace("{1}", JSON.stringify(" ")));
						jQuery(".loader-img").hide();
					},parameters,"",_this.$scope);
					
				};
				
				this.$scope.getTotalExpertsCount = function(parameters){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTotalExpertsCount"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "parameters").replace("{1}", JSON.stringify(parameters)));
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_TYPE_EXPERT_COUNT.url));
					_this.restClient.invoke(REST_URLS.TASK_TYPE_EXPERT_COUNT, function(response) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_TYPE_EXPERT_COUNT.url).replace("{1}", JSON.stringify(response)));
						if(response != undefined && response.message != undefined){
							_this.$scope.expertCount=response.message;		
						}
					}, function(response) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_TYPE_EXPERT_COUNT.url).replace("{1}", JSON.stringify(response)));
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.TASK_TYPE_EXPERT_COUNT.url,"source":_this.$scope.instance});
					},parameters);
				};
				
				this.$scope.getTotalExpertsCountByTaskId = function(taskId){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTotalExpertsCountByTaskId"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}", taskId));
					
					if(taskId){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASKID_EXPERT_COUNT.url));
						_this.restClient.invoke(REST_URLS.TASKID_EXPERT_COUNT, function(response,status, headers, config,scope) {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASKID_EXPERT_COUNT.url).replace("{1}", JSON.stringify(response)));
							if(response != undefined && response.message != undefined){
								_this.$scope.expertCount=response.message;	
							}
						}, function(response,status, headers, config,scope	) {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASKID_EXPERT_COUNT.url).replace("{1}", JSON.stringify(response)));
							if(response == MessageConstants.TASK_ID_NOT_FOUND){
								// Do nothing as we are providing notification in experts panel
							}else{
								_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.TASKID_EXPERT_COUNT.url,"source":_this.$scope.instance});
							}
						}, null, null, _this.$scope, taskId);
					}
				};
	
				this.$scope.refreshExpertPanel = function() {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "refreshExpertPanel"));
					_this.$scope.expertPageNumber = 1;
					var parameter = _this.$scope.getParameterObject(_this.$scope.expertPageNumber,_this.$scope.expertPageSize);
					
					_this.$scope.getTaskTypeExperts(parameter);
					if (_this.$scope.taskTypeExpertList && _this.$scope.taskTypeExpertList.length < _this.$scope.expertCount) {
						_this.$scope.showMoreExpertsButton = false;
					} else {
						_this.$scope.showMoreExpertsButton = true;
					}
				};
				
				this.$scope.loadExpertPanelforNewTaskType = function(taskTypeName) {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "loadExpertPanelforNewTaskType"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeName").replace("{1}", taskTypeName));
					
					_this.$scope.expertPageNumber = 1;
					_this.$scope.expertCount = 0;
					_this.$scope.selectedTaskTypeName = taskTypeName;
					_this.$scope.panelSubHeaderText = taskTypeName; // header Title
					
					// get total number of experts
					var expertsCountParameter = _this.$scope.getParameterObject(0, 0);
					_this.$scope.getTotalExpertsCount(expertsCountParameter);
	
					var expertsListParameter = _this.$scope.getParameterObject(_this.$scope.expertPageNumber,_this.$scope.expertPageSize);
					_this.$scope.getTaskTypeExperts(expertsListParameter);
				};
				
				this.$scope.loadExpertPanelforTaskId = function(taskId,pageNum,pageSize){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "loadExpertPanelforTaskId"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}", taskId));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNum").replace("{1}", pageNum));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}", pageSize)); 

					if(taskId){
						_this.$scope.getTotalExpertsCountByTaskId(taskId);
						var parameter = _this.$scope.getParameterObjectForPagination(pageNum, pageSize);
	
						_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_GUIDANCE_DATA_BYPAGE.url));
						_this.restClient.invoke(REST_URLS.TASK_GUIDANCE_DATA_BYPAGE, function(response,status, headers, config,scope) {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_GUIDANCE_DATA_BYPAGE.url).replace("{1}", JSON.stringify(response)));
							if(response && response.expertList != undefined ){
								if(_this.$scope.expertPageNumber==1){
									_this.$scope.taskTypeExpertList =  response.expertList;
									_this.$scope.highestRatingVal = _this.$scope.taskTypeExpertList[0].rating;
								}else{
									for(var i=0;i<response.expertList.length;i++){
										_this.$scope.taskTypeExpertList.push(response.expertList[i]);
									}
								}
							}
						},function(response,status, headers, config,scope) {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_GUIDANCE_DATA_BYPAGE.url).replace("{1}", JSON.stringify(response)));
							if(response == MessageConstants.TASK_ID_NOT_FOUND){
								_this.$scope.partialsLoaderService.closeTaskDetailsModal();
								_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.EXPERT_LIST_FAILURE_TASK_NOT_FOUND,"source":_this.$scope.instance});
							}else{
								_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.TASK_GUIDANCE_DATA_BYPAGE.url,"source":_this.$scope.instance});
							}
						}, parameter, null, _this.$scope, taskId);
					}
				};
				
				this.$scope.assignTo=function(taskId,assignToList){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","assignTo"));
					var scope=this.scope;
					var jsonData = {
							"taskids": [taskId],
							 "assignedToList": [assignToList]					
							 };
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_ASSIGNTO.url));
					this.restClient.invoke(REST_URLS.TASK_ASSIGNTO, function(response,status, headers, config, scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_ASSIGNTO.url).replace("{1}", JSON.stringify(response)));
						var payload = {};
						payload.taskId = _this.$scope.config.params.taskId;
						_this.$scope.eventBus.fireEvent(EventConstants.TASK_ASSIGN_TO_USER, payload);
						var successMessage = MessageConstants.TASK_ACTION_ASSIGNED_TO;
						successMessage = successMessage.replace("{0}",taskId).replace("{1}",assignToList);		
						_this.$scope.eventBus.fireEvent(NotificationConstants.SUCCESS,successMessage);
					}, function(response,status, headers, config, scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_ASSIGNTO.url).replace("{1}", JSON.stringify(response)));
						_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.UNABLE_ASSIGNTASK+assignToList,"source":scope.instance});
					},null,jsonData,_this.$scope);
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","assignTo"));
				};
				
				this.$scope.delegateTaskToExpert=function(taskId,delegateToList){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","delegateTaskToExpert"));
					var scope=this.scope;
					if(_this.$scope.sharedService.getCurrentUser() == delegateToList){
						var alertMessage = MessageConstants.CANNOT_DELEGATETASK;
						_this.$scope.logger.debug("alertMessage="+alertMessage);
						_this.$scope.partialsLoaderService.launchAlertBox(alertMessage);
					    _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","delegateTaskToExpert"));
						return;
					}
					var jsonData = {
							"taskIDs": [taskId],
							"sourceUserID":[_this.$scope.sharedService.getCurrentUser()],
							 "targetUserID": delegateToList					
							 };
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_DELEGATE.url));
					this.restClient.invoke(REST_URLS.TASK_DELEGATE, function(response,status, headers, config, scope){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_DELEGATE.url).replace("{1}", JSON.stringify(response)));
						jQuery(".loader-img").hide();
						var payload = {};
						payload.taskId = _this.$scope.config.params.taskId;
						_this.$scope.eventBus.fireEvent(EventConstants.BASIC_DELEGATE_SUCCESSFUL, payload);
						var responseJSON=JSON.parse(response.message);
						var successMessage = responseJSON.Success.toString(); // As only one taskID, we are excepting only one message
						var failureMessage = responseJSON.Failure.toString();
						if(successMessage.length >0){
							_this.$scope.eventBus.fireEvent(NotificationConstants.SUCCESS,successMessage);
						}
						if(failureMessage.length >0){
							_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":failureMessage,"source":scope.instance});
						}
					}, function(response,status, headers, config, scope){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_DELEGATE.url).replace("{1}", JSON.stringify(response)));
						scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.UNABLE_DELEGATETASK+delegateToList,"source":scope.instance});
					},null,jsonData,scope);	
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","delegateTaskToExpert"));
				};
				
	
				this.$scope.getMoreExperts = function() {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getMoreExperts"));
					_this.$scope.expertPageNumber = _this.$scope.expertPageNumber+1;
					if(_this.$scope.config.params.tagList){
						var parameter = _this.$scope.getParameterObject( _this.$scope.expertPageNumber, _this.$scope.expertPageSize);
						_this.$scope.getTaskTypeExperts(parameter);
					}else if(_this.$scope.config.params.taskId){
						_this.$scope.loadExpertPanelforTaskId(_this.$scope.config.params.taskId,_this.$scope.expertPageNumber,_this.$scope.expertPageSize);
					}
				};
				
				this.$scope.loadAllTaskName=function(){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "loadAllTaskName"));
					var pathparam = "2";
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CANDYBARS_GET.url));
					_this.restClient.invoke(REST_URLS.CANDYBARS_GET, function(response) {	
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.CANDYBARS_GET.url).replace("{1}", JSON.stringify(response)));
						if(response){
							_this.$scope.config.expertTaskName=response; 
						}else{
							_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.UPDATE_KEYLINKS_FAILURE_NOTIFICATION,"source":_this.$scope.instance});
						}
					},function(response){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.CANDYBARS_GET.url).replace("{1}", JSON.stringify(response)));
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.CANDYBARS_GET.url,"source":_this.$scope.instance});
					},"","","",pathparam);
				};
				
				this.$scope.getLogLevel = function() {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getLogLevel"));
					if (_this.$scope.userPreferences && _this.$scope.userPreferences["logLevel"]) {
						return _this.$scope.userPreferences["logLevel"];
					} else {
						return "INFO";
					}
				};
				
				this.$scope.showNoData = function(panel, message) {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "showNoData"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "panel").replace("{1}", panel));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "message").replace("{1}", JSON.stringify(message)));
					
					if (typeof message == "undefined") {
						_this.$scope.noDataMesssage[panel] = MessageConstants.NO_DATA_AVAILABLE;
					} else {
						_this.$scope.noDataMesssage[panel] = message;
					}
				};
				
	        }catch(exception){
	           console.error("Gadget Exception in defineScope block of taskExperts_4C99F025_0098_1034_B712_1_Controller: "+exception);
	        }  
       },
});
/*
* Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
*/
taskExperts_4C99F025_0098_1034_B712_1_Controller.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','config','RootService','GadgetService','LocalizationService','SharedService','PartialsLoaderService','PermissionService', 'PermissionService'];

