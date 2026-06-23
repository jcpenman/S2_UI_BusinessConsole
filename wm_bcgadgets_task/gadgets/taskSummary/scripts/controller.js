// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
* taskSummary
* 
* This function provides an AngularJS Controller for the gadget. It should contain the business logic to control the flow of the data in the gadget. 
* Refer to https://docs.angularjs.org/guide/controller
*/
     var taskSummary_4C99F020_0098_1034_9DFA_1_Controller = BaseController.extend({
       
       /** Constructor function to handle the initialization of the controller. 
       */
       init : function($scope, restClient,eventBus,$log,config,RootService,ListManagementService,GadgetService,LocalizationService,SharedService,UtilService,PermissionService,PartialsLoaderService) {
	       try{
				/*
				* Initialize the BaseController with the $scope, eventBus and restClient object 
				*/
				this._super($scope,eventBus,restClient);
				this.$scope.restClient = restClient;
				this.$scope.eventBus = eventBus;
				
				
				//Initialize config params
				if(!config.params)
					config.params = {};
				$scope.config=config;
				$scope.rootService = RootService;
				$scope.listManagementService = ListManagementService;
				$scope.gadgetService = GadgetService;
				$scope.sharedService = SharedService;
				$scope.utilService = UtilService;
				$scope.permissionService = PermissionService;
				$scope.partialsLoaderService = PartialsLoaderService
				
				$scope.filteredChildTaskStatus = TASK_STATUS_CONSTANTS.DEFAULT;
				
				$scope.enableOpenCAFPortlet = true;
				$scope.cancelledCount = 0;
				$scope.completedCount = 0;
				$scope.errorCount = 0;
				$scope.expiredCount = 0;
				$scope.suspendedCount = 0;
				$scope.activeCount = 0;
				$scope.totalChildTaskCount = 0;
				$scope.othersCount = 0;
		
				$scope.$log = $log;
				$scope.isGadgetLoadingError = false;
	      		this.$scope.instance = "taskSummary_4C99F020_0098_1034_9DFA_1_Controller";
	      		$scope.logger = $scope.$log.getInstance(this.$scope.instance, $scope.sharedService.getLogLevel());
	      		$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));

				$scope.getPreferences();
				
				$scope.taskdetailsactivetab = 2;
				if($scope.sharedService.userPreferences.TESource == 'IS')
					$scope.taskdetailsactivetab = 1;
				
				if($scope.validateConfig(config)){
					$scope.getTaskDetailsData();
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
	    		
	       }catch(exception){
             console.error("Gadget Exception in init block of taskSummary_4C99F020_0098_1034_9DFA_1_Controller: "+exception);
           }
              
       },
       
       defineListeners:function(){
			this._super();
			this.eventBus.addEventListener(EventConstants.TASK_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.GET_TASK_CHILDREN_STATUS,this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.UPDATE_TASK_DETAILS_TODO,this._handleEvents.bind(this));
      		
      		this.eventBus.addEventListener(EventConstants.TASK_ASSIGN_TO_USER,this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.ACCEPT_TASK_SUCCESSFUL,this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.ACCEPT_FOR_TASK_SUCCESSFUL,this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.BASIC_DELEGATE_SUCCESSFUL,this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.TASK_REMOVE_DELEGATION_SUCCESSFUL,this._handleEvents.bind(this));

       },
       
       destroy : function(event) {
	   		this.eventBus.removeEventListener(EventConstants.TASK_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
			this.eventBus.removeEventListener(EventConstants.GET_TASK_CHILDREN_STATUS,this._handleEvents.bind(this));
			this.eventBus.removeEventListener(EventConstants.UPDATE_TASK_DETAILS_TODO,this._handleEvents.bind(this));
			this.eventBus.removeEventListener(EventConstants.TASK_ASSIGN_TO_USER,this._handleEvents.bind(this));
			this.eventBus.removeEventListener(EventConstants.ACCEPT_TASK_SUCCESSFUL,this._handleEvents.bind(this));
			this.eventBus.removeEventListener(EventConstants.ACCEPT_FOR_TASK_SUCCESSFUL,this._handleEvents.bind(this));
			this.eventBus.removeEventListener(EventConstants.BASIC_DELEGATE_SUCCESSFUL,this._handleEvents.bind(this));
			this.eventBus.removeEventListener(EventConstants.TASK_REMOVE_DELEGATION_SUCCESSFUL,this._handleEvents.bind(this));
       },
       
       _handleEvents:function(eventType,payload,context){
	   		var _this = this;
			switch(eventType){
				case EventConstants.TASK_DETAILS_DASHBOARD_LOADED:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.TASK_DETAILS_DASHBOARD_LOADED));
					_this.$scope.config.params.taskId = payload.instanceId;
					_this.$scope.config.params.selectedChildTask = payload.selectedChildTask;
					if(_this.$scope.validateConfig(_this.$scope.config)){
						_this.$scope.getTaskDetailsData();
					}
					break;
				case EventConstants.GET_TASK_CHILDREN_STATUS:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.GET_TASK_CHILDREN_STATUS));
					_this.$scope.getTaskChildrenStatus(payload.parentTaskIds);
					break;
				case EventConstants.UPDATE_TASK_DETAILS_TODO:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.UPDATE_TASK_DETAILS_TODO));
					_this.$scope.getTaskChildrenStatus(_this.$scope.config.params.taskId);
					break;
				case EventConstants.TASK_ASSIGN_TO_USER:				_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.TASK_ASSIGN_TO_USER));
				case EventConstants.ACCEPT_TASK_SUCCESSFUL:				_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.ACCEPT_TASK_SUCCESSFUL));
				case EventConstants.ACCEPT_FOR_TASK_SUCCESSFUL: 		_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.ACCEPT_FOR_TASK_SUCCESSFUL));	
				case EventConstants.BASIC_DELEGATE_SUCCESSFUL:			_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.BASIC_DELEGATE_SUCCESSFUL));
				case EventConstants.TASK_REMOVE_DELEGATION_SUCCESSFUL:	_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.TASK_REMOVE_DELEGATION_SUCCESSFUL));
					if(_this.$scope.validateConfig(_this.$scope.config) && _this.$scope.config.params.taskId == payload.taskId){
						_this.$scope.getTaskDetailsData();
					}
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
					_this.$scope.contributors={};
					_this.$scope.contributors.contributorsExpanded=false;
					_this.$scope.contributedUsers = {};
					_this.$scope.contributedUsers.name = [];
					_this.$scope.contributedUsers.rating="";
					_this.$scope.highestRating=0;
					_this.$scope.maxUserEndorseRating = 1.0;
					
					if(Object.keys(_this.$scope.permissionService.globalPermissions).length ==0){
						_this.$scope.permissionService.initializeGlobalPermissions();
					}
					_this.$scope.updateTabLabels(config);
					if(isEmptyValue(config.params.taskId)){
						_this.$scope.isGadgetLoadingError = true;
						return false;
					}else{
						_this.$scope.isGadgetLoadingError = false;
						return true;
					}
				};
				
				/**
				 * Update the tab labels
				 * @param config
				 * Note: Priority for using labels:-
				 *	1) Use configured label (if present)
				 *	2) Use label from user preferences settings if present
				 *	3) Use label from customize business console settings via shared service
				 */
				this.$scope.updateTabLabels = function(config){
					if(config.params.summaryTabLabel && config.params.summaryTabLabel != ""){
						_this.$scope.config.params.summaryTabLabel = config.params.summaryTabLabel;
					} else {
						
						_this.$scope.config.params.summaryTabLabel = _this.$scope.userPreferences && _this.$scope.userPreferences.customTDSummaryTitle
						?_this.$scope.userPreferences.customTDSummaryTitle:_this.$scope.sharedService.getCustomUserPreference('customTDSummaryTitle');
					}
					if(config.params.businessDataTabLabel && config.params.businessDataTabLabel != ""){
						_this.$scope.config.params.businessDataTabLabel = config.params.businessDataTabLabel;
					} else {
						_this.$scope.config.params.businessDataTabLabel = _this.$scope.userPreferences && _this.$scope.userPreferences.customTDBusinessDataTitle 
						?_this.$scope.userPreferences.customTDBusinessDataTitle:_this.$scope.sharedService.getCustomUserPreference('customTDBusinessDataTitle');
					}
				};
				
				this.$scope.validateGadgetURL = function(){
					if(_this.$scope.utilService.isFalse(_this.$scope.config.params.showBusinessDataGadget)){ // If showBusinessDataGadget is not enabled then URL is valid for open CAF portlet.
						_this.$scope.enableOpenCAFPortlet = true; // enable the default Open CAF portlet
						return true;
					}else if(!_this.$scope.utilService.isEmpty(_this.$scope.config.params.businessDataGadgetURL)){ // If showBusinessDataGadget is enabled and businessDataGadgetURL is not empty then URL is valid with Custom Gadget. 
						_this.$scope.enableOpenCAFPortlet = false; // Disable the default Open CAF portlet
						return true;
					}else{ // businessDataGadgetURL is Empty have to read from Task Details.
						_this.$scope.enableOpenCAFPortlet = true; // enable the default Open CAF portlet
						return false;
					}
				};
				
				this.$scope.getPreferences = function(){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getPreferences"));
					var userPreferenceInput = [];
					
					userPreferenceInput.push({"preferenceName" : "customTDBusinessDataTitle","preferenceType":"sbpmPreferences"});
					userPreferenceInput.push({"preferenceName" : "customTDSummaryTitle","preferenceType":"sbpmPreferences"});
					userPreferenceInput.push({"preferenceName" : "selectedTDTab","preferenceType":"sbpmPreferences"});
					userPreferenceInput.push({"preferenceName" : "taskTypeDefaultId","preferenceType":"sbpmPreferences"});
					userPreferenceInput.push({"preferenceName" : "showChildTaskInstance","preferenceType":"taskSbpUserPreferences"});
					userPreferenceInput.push({"preferenceName" : "TESource","preferenceType":"sbpmPreferences"});
					
					var data = {"userPreferenceInput" : userPreferenceInput};
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url));
					_this.restClient.invoke(REST_URLS.GET_MULTIPLE_USER_PREFRENECES,function(response){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
						if(response){
							if(!_this.$scope.userPreferences){
								_this.$scope.userPreferences = {};
							}
							_this.$scope.userPreferences.customTDBusinessDataTitle = _this.$scope.sharedService.getParsedCustomUserPreference(response.customTDBusinessDataTitle[0]);;
							_this.$scope.userPreferences.customTDSummaryTitle = _this.$scope.sharedService.getParsedCustomUserPreference(response.customTDSummaryTitle[0]);
							_this.$scope.userPreferences.selectedTDTab = "businessData";
							_this.$scope.userPreferences.taskTypeDefaultId = response.taskTypeDefaultId;
							_this.$scope.updateTabLabels(_this.$scope.config);
							_this.$scope.sharedService.userPreferences["showChildTaskInstance"] = response.showChildTaskInstance[0];
							_this.$scope.sharedService.userPreferences["TESource"] = response.TESource;
						}
						
					},function(response){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.GET_USER_PREFERENCES.url,"source":_this.$scope.instance});
					},PARAM_CONSTANTS.EMPTY,data,PARAM_CONSTANTS.EMPTY);
				};
				
				this.$scope.switchTab = function(tabValue){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "switchTab"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tabValue").replace("{1}", tabValue));
					_this.$scope.taskdetailsactivetab= tabValue;
				}
				
				/**
				 * Legacy method. Feature is removed.
				 */
				this.$scope.updateDetailsTabPreference = function(preferenceName,preferenceValue,isLocal){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "updateDetailsTabPreference"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "preferenceName").replace("{1}", preferenceName));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "preferenceValue").replace("{1}", preferenceValue));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isLocal").replace("{1}", isLocal));
					
					if(!(isLocal == true)){
						_this.$scope.rootService.updateUserPreference(preferenceName, preferenceValue);
					}
					if(preferenceValue == TAB_CONSTANTS.TD_SUMMARY){
						_this.$scope.taskdetailsactivetab = 1;
					}else if(preferenceValue == TAB_CONSTANTS.TD_BUSINESS_DATA){
						_this.$scope.taskdetailsactivetab = 2;
					}
				};
				
				this.$scope.getTaskDetailsData = function() {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTaskDetailsData"));
					_this.$scope.loadSbpmTagsForTask = _this.$scope.config.params.taskId;
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_DETAILS.url));
					_this.restClient.invoke(REST_URLS.TASK_DETAILS, function(response) {	
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_DETAILS.url).replace("{1}", JSON.stringify(response)));
						_this.$scope.taskDetails = response;
						if(_this.$scope.taskDetails){
							var status = _this.$scope.taskDetails.status;
							
							if(_this.$scope.taskDetails.taskDetailGadgetURI){
								_this.$scope.config.params.businessDataGadgetURL = _this.$scope.taskDetails.taskDetailGadgetURI;
							}
							_this.$scope.validateGadgetURL(); // Still businessDataGadgetURL is empty then fall back to default open CAF portlet.
											
							_this.$scope.taskDetails.statusIconSrc = _this.$scope.gadgetService.getActionStatusIcon(status);
							
							_this.$scope.taskDetails.status = status.charAt(0).toUpperCase() + status.substr(1).toLowerCase();
						}
						
						var taskTreeRows = [];
					
							var row = {};
							row.id = _this.$scope.taskDetails.id;
							row.status = _this.$scope.taskDetails.status;
							row.showChildren=false;
							taskTreeRows.push(row);
						
							_this.$scope.originalTreeRows = taskTreeRows;			
							_this.$scope.lhsTree = JSON.stringify(taskTreeRows);
							_this.$scope.taskDetails.priorityName = getPriorityName(_this.$scope.taskDetails.priority);
							_this.$scope.taskDetails.priorityColor = getPriorityColor(_this.$scope.taskDetails.priorityName);
							_this.$scope.taskDetails.expiryDate = _this.$scope.taskDetails.expireDate;
							
							_this.$scope.getTaskChildrenStatus(_this.$scope.taskDetails.m_parentTaskID);
							var payload = {};
							payload.taskAppName = response.taskType.taskAppName
							payload.taskTypeName = response.taskType.taskTypeName;
							payload.taskID =_this.$scope.config.params.taskId;
							_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.LOAD_BUSINESS_DATA_PORTLET).replace("{1}",JSON.stringify(payload)));
							_this.eventBus.fireEvent(EventConstants.LOAD_BUSINESS_DATA_PORTLET,payload);
						
						jQuery(".loader-img").hide();
					}, function(error) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_DETAILS.url).replace("{1}", JSON.stringify(error)));
						jQuery(".loader-img").hide();
						_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":error,"source":_this.$scope.instance});
					}, JS.NULL, JS.NULL, JS.NULL, _this.$scope.config.params.taskId);	
				};
				
				this.$scope.updateTask = function() {		
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "updateTask"));
					var jsonData = {};
					jsonData["name"] = _this.$scope.taskDetails.name;
					jsonData["description"] = _this.$scope.taskDetails.description;
					jsonData["priority"] = _this.$scope.taskDetails.priority;
					jsonData["customTaskID"] = _this.$scope.taskDetails.customTaskID;
					if(jQuery("#bc-td-isMandatory-checkbox")[0] != JS.EMPTY){
						if(jQuery("#bc-td-isMandatory-checkbox")[0].checked){
							_this.$scope.taskDetails.isMandatory = 1;
						}
						else{
							_this.$scope.taskDetails.isMandatory = 0;
						}
					}
					jsonData["isMandatory"] = _this.$scope.taskDetails.isMandatory;
					if(_this.$scope.taskDetails.expiryDate == JS.NULL && typeof _this.$scope.taskDetails.expiryDate != JS.EMPTY_STRING){
						jsonData["expireDate"] = "";
					}			
					else if(_this.$scope.taskDetails.expiryDate){
						jsonData["expireDate"] = moment(_this.$scope.taskDetails.expiryDate).format('MM/DD/YYYY HH:mm:ss a');
					}
					if(_this.$scope.taskDetails.status == "Scheduled"){
						if(_this.$scope.taskDetails.taskScheduleDate == null && typeof _this.$scope.taskDetails.taskScheduleDate != "undefined" ){
							jsonData["taskScheduleDate"] = "";
						}			
						else if(_this.$scope.taskDetails.taskScheduleDate){
							jsonData["taskScheduleDate"] = moment(_this.$scope.taskDetails.taskScheduleDate).format('MM/DD/YYYY HH:mm:ss a');
						}
					}
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_UPDATE_POST.url));
					_this.restClient.invoke(REST_URLS.TASK_UPDATE_POST, function(response,status, headers, config,$scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_UPDATE_POST.url).replace("{1}", JSON.stringify(response)));
						$scope.getTaskDetailByTaskId($scope.config.params.taskId);
						_this.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.TASK_UPDATED);
					}, function(response,status, headers, config,$scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_UPDATE_POST.url).replace("{1}", JSON.stringify(response)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK_STATUS.replace("{0}", status));
						_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.UNABLE_TASKUPDATE,"source":_this.$scope.instance});
					}, JS.NULL, jsonData, _this.$scope, _this.$scope.config.params.taskId);
				};
				
				
				this.$scope.getTaskDetailByTaskId = function(taskId) {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTaskDetailByTaskId"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}", taskId));
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_DETAILS.url));
					_this.restClient.invoke(REST_URLS.TASK_DETAILS, function(response) {	
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_DETAILS.url).replace("{1}", JSON.stringify(response)));
						_this.$scope.taskDetails = response;

						if(_this.$scope.taskDetails && _this.$scope.taskDetails.taskDetailGadgetURI){
							_this.$scope.config.params.businessDataGadgetURL = _this.$scope.taskDetails.taskDetailGadgetURI;
						}
						_this.$scope.validateGadgetURL(); // Still businessDataGadgetURL is empty then fall back to default open CAF portlet.
						var status = _this.$scope.taskDetails.status;
						_this.$scope.taskDetails.status = status.charAt(0).toUpperCase() + status.substr(1).toLowerCase();
						_this.$scope.loadSbpmTagsForTask = taskId;				
						jQuery(".loader-img").hide();
						_this.$scope.taskDetails.priorityName = getPriorityName(_this.$scope.taskDetails.priority);
						_this.$scope.taskDetails.priorityColor = getPriorityColor(_this.$scope.taskDetails.priorityName);
						_this.$scope.taskDetails.expiryDate = _this.$scope.taskDetails.expireDate;
					}, function(response,status, headers, config,$scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_DETAILS.url).replace("{1}", JSON.stringify(response)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK_STATUS.replace("{0}", status));
						jQuery(".loader-img").hide();
						if(response == MessageConstants.TASK_ID_NOT_FOUND){
							_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.TASK_ID_NOT_FOUND,"source":_this.$scope.instance});
						}else{
							_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.TASK_DETAILS.url + "/" + taskId,"source":_this.$scope.instance} );
						}
					}, JS.NULL, JS.NULL, JS.NULL, taskId);
				};
				
				
				this.$scope.addTags = function(taskId, tag){
					var jsonData = {
							 "tags": [tag],
							 "taskID": taskId
							 };
					_this.restClient.invoke(REST_URLS.TAGS_ADD_POST, function(response,status, headers, config,$scope) {
						$scope.expertPageNumber=PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER;
					}, function(response,status, headers, config,$scope) {
						//_this.eventBus.fireEvent(NotificationConstants.ERROR,"Unable to invoke REST call to /rest/bc/guidance/addtags");
					},JS.NULL,jsonData,_this.$scope);
				};
				
				this.$scope.deleteTags = function(taskId, tag){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "deleteTags"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}", taskId));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tag").replace("{1}", tag));
					
					var jsonData = {
							 "tags": [tag],
							 "taskID": taskId
							 };
					// if last task tag is removed. No expert will be present
					if(_this.$scope.tags.length == 1 && tag == _this.$scope.tags[0]){
						_this.$scope.expertList = [];
						_this.$scope.totalExpertCount = 0;
						_this.$scope.showMoreExpertsButton = false;
					}
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TAGS_DELETE_POST.url));
					_this.restClient.invoke(REST_URLS.TAGS_DELETE_POST, function(response,status, headers, config,$scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TAGS_DELETE_POST.url).replace("{1}", JSON.stringify(response)));
						$scope.expertPageNumber=PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER;
					}, function(response,status, headers, config,$scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TAGS_DELETE_POST.url).replace("{1}", JSON.stringify(response)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK_STATUS.replace("{0}", status));
						//_this.eventBus.fireEvent(NotificationConstants.ERROR,"Unable to invoke REST call to"+REST_URLS.TAGS_DELETE_POST.url);
					},JS.NULL,jsonData,_this.$scope);
				};
				
				this.$scope.setTags = function(sbpmTags) {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "setTags"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "sbpmTags").replace("{1}", JSON.stringify(sbpmTags)));
					var tagsArray = new Array();
					for ( var i in sbpmTags) {
						if (sbpmTags.hasOwnProperty(i)) {
							tagsArray.push(sbpmTags[i].keywordName);
						}
					}
	
					_this.$scope.tags = tagsArray;
				};
						
	
				this.$scope.getTags = function() {
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTags"));
						return _this.$scope.tags;
				};
				
				this.$scope.toggleContributorsExpanded = function(){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "toggleContributorsExpanded"));
					_this.$scope.contributors.contributorsExpanded=!_this.$scope.contributors.contributorsExpanded;
				};
			
				this.$scope.launchEndorseModal = function() {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "launchEndorseModal"));
					_this.$scope.contributedUsers.name = [];
					if (!_this.$scope.taskDetails.contributedByDisplayList
							|| _this.$scope.taskDetails.contributedByDisplayList.length == 0) {
						var alertMessage=MessageConstants.NOUSER_ENDORSMENT;			
						_this.$scope.gadgetService.partialsLoaderService.launchAlertBox(alertMessage);
						return;
					}
					jQuery('#endorseModal').modal({
			            backdrop: false,
			            keyboard: true,
			            show: false
			        });
					jQuery('#endorseModal').modal();
					
				};
			
				this.$scope.closeEndorseModal = function() {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "closeEndorseModal"));
					jQuery("#endorseModal").modal("hide");
				};
					
				this.$scope.endorseUserByRating = function(){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "endorseUserByRating"));
					if(!_this.$scope.contributedUsers.name || _this.$scope.contributedUsers.name.length == 0){
						var alertMessage=MessageConstants.SELECTUSER_ENDORSMENT;			
						_this.$scope.gadgetService.partialsLoaderService.launchAlertBox(alertMessage);
						return;
					}
					
					var ratingValue = (_this.$scope.contributedUsers.rating * _this.$scope.maxUserEndorseRating)/5;
		
					var endorsedUsers = new Array();
					for(key in _this.$scope.contributedUsers.name){
						if(_this.$scope.contributedUsers.name.hasOwnProperty(key)){
							endorsedUsers.push(_this.$scope.taskDetails.contributedByList[_this.$scope.contributedUsers.name[key]]);
						}
					}
					
					var jsonData = {
							 "usersToBeEndorsed": endorsedUsers,
							 "keywordsName": _this.$scope.tags,
							 "rating":ratingValue
							 };
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.ENDORSE_USER_BY_RATING.url));
					_this.restClient.invoke(REST_URLS.ENDORSE_USER_BY_RATING, function(response,status, headers, config,$scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.ENDORSE_USER_BY_RATING.url).replace("{1}", JSON.stringify(response)));
						// var success = response;
						$scope.expertPageNumber=PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER;
						$scope.contributedUsers.name = [];
						var payload = {};
						payload.taskId = $scope.config.params.taskId;
						_this.eventBus.fireEvent(EventConstants.TASK_ENDORSE_SUCCESSFUL,payload);
					}, function(response,status, headers, config,$scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.ENDORSE_USER_BY_RATING.url).replace("{1}", JSON.stringify(response)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK_STATUS.replace("{0}", status));
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.ENDORSE_USER_BY_RATING.url,"source":_this.$scope.instance});
					},JS.NULL,jsonData,_this.$scope);
				};
			
				this.$scope.openProcessDetailsPage = function(processInstanceId,processModelId){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "openProcessDetailsPage"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "processInstanceId").replace("{1}", processInstanceId));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "processModelId").replace("{1}", processModelId));
					
					var detailsPortletAlias = "wmp" + _this.$scope.taskDetails.processDetailsPortletAlias;
			         var url = "/webm.apps.mon.biz.process.instance.detail?" + detailsPortletAlias + ".modelId=" + processModelId
			                	+ '&' + detailsPortletAlias + ".instanceId=" + processInstanceId;
			    
					window.open(url, '_blank');
				};
			
				this.$scope.getTaskChildrenStatus = function(parentTaskId){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTaskChildrenStatus"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "parentTaskId").replace("{1}", parentTaskId));
					
					_this.$scope.cancelledCount = 0;
					_this.$scope.completedCount =0 ;
					_this.$scope.errorCount = 0;
					_this.$scope.expiredCount = 0;
					_this.$scope.suspendedCount = 0;
					_this.$scope.activeCount = 0;
					
					if(_this.$scope.config.params.taskId == null){
						return;
					}
					var m_parentTaskId = _this.$scope.config.params.taskId;
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_COLLABORATION.url));
					_this.restClient.invoke( REST_URLS.TASK_COLLABORATION, 
						function(response,status, headers, config) {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_COLLABORATION.url).replace("{1}", JSON.stringify(response)));
							var childTasks = response.tasks;
							if( childTasks && !angular.isArray(childTasks) ){
								childTasks = new Array();
								childTasks.push(response.tasks);
							}
							
							_this.$scope.childTasks = childTasks;
							if(childTasks){
								_this.$scope.listManagementService.updateCachedChildTaskForGroupTask(childTasks);
							}
							if(_this.$scope.config.params.selectedChildTask != undefined){
								_this.$scope.visibleChildTasks = _this.$scope.listManagementService.getCachedChildTaskForGroupTask();
								if( (!_this.$scope.visibleChildTasks || _this.$scope.visibleChildTasks.length <1)){
									
									if(_this.$scope.taskDetails){
										_this.$scope.getTaskChildrenStatus(_this.$scope.taskDetails.m_parentTaskID);
									}else{
										$scope.$watch(function(){
											return _this.$scope.taskDetails;
										},function(){
											if(_this.$scope.taskDetails && _this.$scope.taskDetails.m_parentTaskID){
												var payload = {};
												payload.parentTaskIds = $scope.taskDetails.m_parentTaskID;
												_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.GET_TASK_CHILDREN_STATUS).replace("{1}",JSON.stringify(payload)));
												_this.$scope.eventBus.fireEvent(EventConstants.GET_TASK_CHILDREN_STATUS,payload);
											}
										});
									}
								}
								//_this.$scope.selectedChildTask=$scope.route.current.params.selectedChildTask;
								childTasks = _this.$scope.visibleChildTasks;
							}else{
								_this.$scope.visibleChildTasks=_this.$scope.childTasks;
							}
							_this.$scope.visibleChildTaskList = new Array();
							if(_this.$scope.visibleChildTasks && _this.$scope.visibleChildTasks.length > 5){
				  				for(var i=0 ; i<5; i++){
				  					_this.$scope.visibleChildTaskList.push(_this.$scope.visibleChildTasks[i]);
				  				}	
				  			}else{
				  				_this.$scope.visibleChildTaskList = _this.$scope.visibleChildTasks;
				  			}
							
							if(childTasks){
								for(var key in childTasks){
									if(childTasks.hasOwnProperty(key)){
										if(childTasks[key].status==='active'){
											_this.$scope.activeCount++;
										}else if(childTasks[key].status==='cancelled'){
											_this.$scope.cancelledCount++;
										}else if(childTasks[key].status==='completed'){
											_this.$scope.completedCount++;
										}else if(childTasks[key].status==='error'){
											_this.$scope.errorCount++;
										}else if(childTasks[key].status==='expired'){
											_this.$scope.expiredCount++;
										}else if(childTasks[key].status==='suspended'){
											_this.$scope.suspendedCount++;
										}
									}
								}
							}
							_this.$scope.totalChildTaskCount = _this.$scope.cancelledCount + _this.$scope.completedCount + _this.$scope.errorCount + _this.$scope.expiredCount + _this.$scope.suspendedCount + _this.$scope.activeCount;
							_this.$scope.othersCount =  _this.$scope.errorCount + _this.$scope.expiredCount + _this.$scope.suspendedCount;
							
						}, 
						function() {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_COLLABORATION.url).replace("{1}", JSON.stringify(" ")));
						},
						[{"name":"taskId","value":m_parentTaskId}],
						"",	null);	
					};
				
					this.$scope.showAllTasks = function(){
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "showAllTasks"));
			  			_this.$scope.visibleChildTaskList = _this.$scope.visibleChildTasks;
					};
				
					this.$scope.filterChildTasks = function(status) {
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "filterChildTasks"));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "status").replace("{1}", status));
						
			  			var visibleChildTasks = _this.$scope.listManagementService.getCachedChildTaskForGroupTask();
			  			var  filteredChildTask= new Array();
			  			
			  			if(status == TASK_STATUS_CONSTANTS.ACTIVE){
			  				_this.$scope.filteredChildTaskStatus = TASK_STATUS_CONSTANTS.ACTIVE;
			  			}else if (status == TASK_STATUS_CONSTANTS.CANCELLED){
			  				_this.$scope.filteredChildTaskStatus = TASK_STATUS_CONSTANTS.CANCELLED;
			  			}else if (status == TASK_STATUS_CONSTANTS.OTHERS){
			  				_this.$scope.filteredChildTaskStatus = TASK_STATUS_CONSTANTS.OTHERS;
			  			}else if(status == TASK_STATUS_CONSTANTS.COMPLETED){
			  				_this.$scope.filteredChildTaskStatus = TASK_STATUS_CONSTANTS.COMPLETED;
			  			}else if(status == TASK_STATUS_CONSTANTS.ALL){
			  				_this.$scope.filteredChildTaskStatus = TASK_STATUS_CONSTANTS.ALL;
			  			}
			  				
			  			for(task in visibleChildTasks){
			  				if(visibleChildTasks.hasOwnProperty(task)){
			  					if(status=="All"){
			  						filteredChildTask.push(visibleChildTasks[task]);
			  					}else if(status!="others"&&visibleChildTasks[task].status==status){
			  						filteredChildTask.push(visibleChildTasks[task]);
			  					}else if(status=="others"&&(visibleChildTasks[task].status!="active"&&visibleChildTasks[task].status!="cancelled"&&visibleChildTasks[task].status!="completed")){
			  						filteredChildTask.push(visibleChildTasks[task]);	
			  					}
			  				}
			  			}
			  			_this.$scope.visibleChildTasks=filteredChildTask;
			  			_this.$scope.visibleChildTaskList = new Array();
			  			if(filteredChildTask.length > 5){
			  				
			  				for(var i=0 ; i<5; i++){
			  					_this.$scope.visibleChildTaskList.push(_this.$scope.visibleChildTasks[i]);
			  				}
			  				
			  			}else{
			  				_this.$scope.visibleChildTaskList = _this.$scope.visibleChildTasks;
			  			}
			  			
					};
					
	       }catch(exception){
	            console.error("Gadget Exception in defineScope block of taskSummary_4C99F020_0098_1034_9DFA_1_Controller: "+exception);
	       }  
       },
});
/*
* Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
*/
taskSummary_4C99F020_0098_1034_9DFA_1_Controller.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','config','RootService','ListManagementService','GadgetService','LocalizationService','SharedService','UtilService','PermissionService','PartialsLoaderService'];

