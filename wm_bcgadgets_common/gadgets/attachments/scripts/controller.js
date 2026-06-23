// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
* attachments
* 
* This function provides an AngularJS Controller for the gadget. It should contain the business logic to control the flow of the data in the gadget. 
* Refer to https://docs.angularjs.org/guide/controller
*/
     var attachments_0EC66CE6_FFD7_1033_9FD5_1_Controller = BaseController.extend({
       
       /** Constructor function to handle the initialization of the controller. 
       */
       init : function($scope, restClient,eventBus,log,config,RootService,UtilService,LocalizationService,SharedService,PartialsLoaderService) {
	       try{
	              /*
	              * Initialize the BaseController with the $scope, eventBus and restClient object 
	              */
	              this._super($scope,eventBus,restClient);
	              this.$scope.config = config;
	              this.$scope.restClient = restClient;
	              this.$scope.eventBus = eventBus;
	              /* Initialize scope functions here, if required.
	              */
	              //this.$scope.restInvocation();
	              
	              this.$scope.rootService = RootService;
				  this.$scope.utilService = UtilService;
				  this.$scope.sharedService = SharedService;
				  this.$scope.partialsLoaderService = PartialsLoaderService;
				  this.$scope.$log = log;
	
				  this.$scope.isGadgetLoadingError = false;
	              this.$scope.instance = "attachments_0EC66CE6_FFD7_1033_9FD5_1_Controller";
	              this.$scope.logger = this.$scope.$log.getInstance(this.$scope.instance, this.$scope.sharedService.getLogLevel());
	    	   	  this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
	    	   	  this.$scope.attachmentPageNumber=1;
	    		  this.$scope.attachmentPageSize=10;
	    		  this.$scope.showLoader = false;
	    		  
	    		  this.$scope.preferenceNameList = [PREFERENCE_CONSTANTS.TASKTYPE_DEFAULT_ID,PREFERENCE_CONSTANTS.TASK_ENGINE_URL];
	              
				
				var _this = this;
				//Initialize config params
				if(!config.params)
					config.params = {};
				//angular.extend(config.params,$routeParams);
				$scope.config=config;
				
				
				this.$scope.$on("localizeResourcesUpdated", function(event,object){
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", localizeResourcesUpdated));
	    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
	    		});
	    		
				
	    		if(LocalizationService.dictionary){
	    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
	    		}
				
				 //WIDGET_TODO : scope.getTaskAttachments(taskId,scope.attachmentPageNumber,scope.attachmentPageSize);
				
				if($scope.validateConfig(config)){
					// If preference already loaded then initialize the gadget, else wait for the preferences to laod.
					if(_this.$scope.sharedService.checkIsPreferencesAvailable(_this.$scope.preferenceNameList)){
						_this.$scope.initAttachmentGadget();
					}else{
						_this.$scope.getPreferences();
					}
				}
	              	
	       }
	      catch(exception){
	            console.error("Gadget Exception in init block of attachments_0EC66CE6_FFD7_1033_9FD5_1_Controller: "+exception);
	      }
              
       },
       
       defineListeners:function(){
    	    this._super();
	   		this.eventBus.addEventListener(EventConstants.PROCESS_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
	   		this.eventBus.addEventListener(EventConstants.TASK_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
	   		this.eventBus.addEventListener(EventConstants.CASE_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
	   		this.eventBus.addEventListener(EventConstants.ACTIVITY_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
       },
       destroy : function(event) {
    	   	this.eventBus.removeEventListener(EventConstants.PROCESS_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
   			this.eventBus.removeEventListener(EventConstants.TASK_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
   			this.eventBus.removeEventListener(EventConstants.CASE_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
   			this.eventBus.removeEventListener(EventConstants.ACTIVITY_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
       },
       _handleEvents:function(eventType,payload,context){
	   		var _this = this;
			switch(eventType){
			case  EventConstants.PROCESS_DETAILS_DASHBOARD_LOADED:
				_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.PROCESS_DETAILS_DASHBOARD_LOADED));
				_this.$scope.config.params.taskId = payload.instanceId;
				_this.$scope.config.params.type = "plm";
				 _this.$scope.isConfigEmpty = false; 
				_this.$scope.getProcessAttachments(payload.instanceId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_ATTACHMENT_PAGE_SIZE);
				break;
			case EventConstants.TASK_DETAILS_DASHBOARD_LOADED:
				_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.TASK_DETAILS_DASHBOARD_LOADED));
				_this.$scope.config.params.taskId = payload.instanceId;
				_this.$scope.config.params.type = payload.type;
				 _this.$scope.isConfigEmpty = false;    // Hiding Attachment from Dashboard as temp fix, because its causing regression because of jQuery selectors.
				_this.$scope.getTaskAttachments(_this.$scope.config.params.taskId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_ATTACHMENT_PAGE_SIZE);
				break;
			case EventConstants.CASE_DETAILS_DASHBOARD_LOADED:
				_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.CASE_DETAILS_DASHBOARD_LOADED));
				_this.$scope.isConfigEmpty = false;
				_this.$scope.getCaseAttachments(_this.$scope.config.params.caseTypeId,_this.$scope.config.params.caseInstanceId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_ATTACHMENT_PAGE_SIZE);
				break;
			case EventConstants.ACTIVITY_DETAILS_DASHBOARD_LOADED:
				_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.ACTIVITY_DETAILS_DASHBOARD_LOADED));
				if(_this.$scope.config.params.type=='activity' && _this.$scope.config.params.instanceId){
					_this.$scope.getCaseActivityAttachments(_this.$scope.config.params.instanceId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);
				}
				break;
			}
       },
       defineScope : function() {
	       try{
	   		
	   		var _this = this;
	   		this.$scope.generateUUID = generateUUID; //get reference to function that is present in WidgetUtils.js
	   		
	   		this.$scope.initAttachmentGadget = function(){
	   			if(_this.$scope.config.params.type=="tlm"){
					_this.$scope.getTaskAttachments(_this.$scope.config.params.taskId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);
				}else if(_this.$scope.config.params.type=="plm"){
					_this.$scope.getProcessAttachments(_this.$scope.config.params.taskId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);
				}else if(_this.$scope.config.params.type=="clm"){
					_this.$scope.getCaseAttachments(_this.$scope.config.params.caseTypeId,_this.$scope.config.params.caseInstanceId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);
				}else if(_this.$scope.config.params.type=="activity"){
					_this.$scope.getCaseActivityAttachments(_this.$scope.config.params.instanceId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);
				}
	   		};
	   		
	   		this.$scope.getPreferences = function(){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getPreferences"));
				var pathParam = [];
				pathParam.push("taskTypeDefaultId");
				var userPreferenceInput = []; // update the _this.$scope.preferenceNameList in init block if you add/remove preferences from here. 
				userPreferenceInput.push({"preferenceName" : PREFERENCE_CONSTANTS.TASKTYPE_DEFAULT_ID,"preferenceType":PREFERENCE_CONSTANTS.SBP_COMMON_PREFERENCES});
				userPreferenceInput.push({"preferenceName" : PREFERENCE_CONSTANTS.TASK_ENGINE_URL,"preferenceType":PREFERENCE_CONSTANTS.SBP_COMMON_PREFERENCES});
				
				var data = {"userPreferenceInput" : userPreferenceInput};
				_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url));
				_this.restClient.invoke(REST_URLS.GET_MULTIPLE_USER_PREFRENECES,function(response){
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
					if(response){
						_this.$scope.sharedService.setMultipleUserPreferences(response);
					}
					_this.$scope.initAttachmentGadget()
					
				},function(response){
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
					_this.eventBus.fireEvent(NotificationConstants.ERROR, MessageConstants.RESTCALL_ERROR  +REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url);
				},PARAM_CONSTANTS.EMPTY,data);
			};
			
	   		
	   		this.$scope.validateConfig = function(config){
	   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",config.params.taskId));
				switch(config.params.type){
				case "plm":
				case "tlm":
					if(isEmptyValue(config.params.taskId)){
						_this.$scope.isConfigEmpty = true;
		   				_this.$scope.isGadgetLoadingError = true;
		   				return false;
					} else {
						return true;
					}
					break;
				case "clm":
					if(isEmptyValue(config.params.caseInstanceId)){
						_this.$scope.isConfigEmpty = true;
		   				_this.$scope.isGadgetLoadingError = true;
		   				return false;
					} else {
						return true;
					}
					break;
				case "activity":
					if(isEmptyValue(config.params.instanceId)){
						_this.$scope.isConfigEmpty = true;
		   				_this.$scope.isGadgetLoadingError = true;
		   				return false;
					} else {
						return true;
					}
					break;
				default:
					_this.$scope.isConfigEmpty = true;
   					_this.$scope.isGadgetLoadingError = true;
					return false;	
				}
				return false;
	   		}
	   		
	   		this.$scope.getTaskAttachments = function(taskId,pageNumber,pageSize) {
	   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTaskAttachments()"));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNumber").replace("{1}",JSON.stringify(pageNumber)));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}",JSON.stringify(pageSize)));
	   			
	   			  _this.$scope.attachmentPageNumber=pageNumber;
	   			  _this.$scope.taskId=taskId;
	   			  var attachmentURL = {};
	   			  attachmentURL.url =  REST_URLS.GET_TASK_ATTACHMENTS.url + "/" + taskId +"/"+pageNumber+"/"+pageSize;
	   			  attachmentURL.method = REST_URLS.GET_TASK_ATTACHMENTS.method;
	   			  attachmentURL.isArray = REST_URLS.GET_TASK_ATTACHMENTS.isArray;
	   			  attachmentURL.headers = REST_URLS.GET_TASK_ATTACHMENTS.headers;
	   			  attachmentURL.serverType = REST_URLS.GET_TASK_ATTACHMENTS.serverType;
	   			  
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", attachmentURL.url));
	   			_this.$scope.showLoader = true;
	   			  _this.restClient.invoke(attachmentURL, function(response) {					
	   				  	_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", attachmentURL.url).replace("{1}", JSON.stringify(response)));
	   					var taskAttachmentsNew = response.taskAttachments;
	   					var taskAttachmentsExisting = _this.$scope.taskAttachmentsExisting;
	   					if(taskAttachmentsNew==JS.EMPTY && taskAttachmentsExisting==JS.EMPTY){	
	   						_this.$scope.taskAttachmentsTotalCount=0;
	   					}
	   					
	   					if(taskAttachmentsNew==JS.EMPTY){
	   					jQuery("#taskAttachmentsMoreButton").hide();
	   					}
	   				
	   					if(taskAttachmentsExisting==JS.EMPTY){
	   						taskAttachmentsExisting=taskAttachmentsNew;
	   					}
	   					
	   					_this.$scope.taskAttachmentsTotalCount=_this.$scope.getTaskAttachmentsCount(taskId);
	   					_this.$scope.taskAttachmentsExisting = taskAttachmentsNew;
	   					
	   					_this.$scope.showLoader = false;
	   				}, function(response,status,headers,config) {
	   					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", attachmentURL.url).replace("{1}", JSON.stringify(response)));
	   					_this.$scope.showLoader = false;
	   				}, "", "", _this.$scope, JS.NULL);
	   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTaskAttachments()")); 
	   		};
	   		
	   		this.$scope.showMore = function(){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","showMore"));
				 var pageSize = _this.$scope.attachmentPageSize;
				_this.$scope.logger.debug("pageSize="+pageSize);
				if(_this.$scope.taskAttachmentsExisting){
					pageSize = _this.$scope.taskAttachmentsExisting.length + pageSize;
				}
				_this.$scope.attachmentPageSize = pageSize;
				_this.$scope.logger.debug("attachmentPageSize="+pageSize);
				_this.$scope.getTaskAttachments(_this.$scope.taskId, _this.$scope.attachmentPageNumber, _this.$scope.attachmentPageSize);	
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","showMore"));
			};
			
			/**
			 * Show more button functionality for cases
			 */
			this.$scope.showMoreCases = function(){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","showMoreCases"));
				 var pageSize = _this.$scope.attachmentPageSize;
				_this.$scope.logger.debug("pageSize="+pageSize);
				if(_this.$scope.caseAttachmentsExisting){
					pageSize = _this.$scope.caseAttachmentsExisting.length + pageSize;
				}
				_this.$scope.attachmentPageSize = pageSize;
				_this.$scope.logger.debug("attachmentPageSize="+pageSize);
				_this.$scope.getCaseAttachments(_this.$scope.config.params.caseTypeId,_this.$scope.config.params.caseInstanceId, _this.$scope.attachmentPageNumber, _this.$scope.attachmentPageSize);	
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","showMoreCases"));
			};
			
			/**
			 * Show more button functionality for case activities
			 */
			this.$scope.showMoreActivities = function(){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","showMoreActivities"));
				 var pageSize = _this.$scope.attachmentPageSize;
				_this.$scope.logger.debug("pageSize="+pageSize);
				if(_this.$scope.caseActivityAttachmentsExisting){
					pageSize = _this.$scope.caseActivityAttachmentsExisting.length + pageSize;
				}
				_this.$scope.attachmentPageSize = pageSize;
				_this.$scope.logger.debug("attachmentPageSize="+pageSize);
				_this.$scope.getCaseActivityAttachments(_this.$scope.config.params.instanceId, _this.$scope.attachmentPageNumber, _this.$scope.attachmentPageSize);	
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","showMoreActivities"));
			};
			
	   		this.$scope.getProcessAttachments = function(processInstanceId,pageNumber,pageSize) {
	   			
	   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getProcessAttachments()"));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "processInstanceId").replace("{1}",JSON.stringify(processInstanceId)));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNumber").replace("{1}",JSON.stringify(pageNumber)));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}",JSON.stringify(pageSize)));
	   			
	   			
	   			_this.$scope.attachmentPageNumber=pageNumber;
	   			  
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.PROCESS_ATTACHMENTS.url));
	   			
   				_this.restClient.invoke(REST_URLS.PROCESS_ATTACHMENTS, function(response) {					
   					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.PROCESS_ATTACHMENTS.url).replace("{1}", JSON.stringify(response)));
   					var processAttachments = response.taskAttachments;
   							
   					_this.$scope.taskAttachmentsTotalCount = 0;
   					if(processAttachments){
   						_this.$scope.taskAttachmentsTotalCount = processAttachments.length;
   					}
   					_this.$scope.attachments = processAttachments;
   					_this.$scope.taskAttachmentsExisting = 	processAttachments;
   				}, function(response,status,headers,config) {
   					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.PROCESS_ATTACHMENTS.url).replace("{1}", JSON.stringify(response)));
   				},[{"name":"pageNumber","value":pageNumber},{"name":"pageSize","value":pageSize}], "", _this.$scope,processInstanceId);
   				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getProcessAttachments()"));
	   		};
	   		
	   		/**
	   		 * Get case attachments
	   		 * @param caseTypeId
	   		 * @param caseInstanceId
	   		 * @param pageNumber
	   		 * @param pageSize
	   		 */
	   		this.$scope.getCaseAttachments = function(caseTypeId, caseInstanceId,pageNumber, pageSize) {
				_this.$scope.logger.info("Entering getCaseAttachments");
				var searchQuery = {};
				searchQuery["pageSize"] = pageSize;
				searchQuery["pageNum"] = pageNumber;
				searchQuery["pageCountReq"] = "true";
				searchQuery["includeBusinessData"] = "false";
				var searchQueryJSON = JSON.stringify(searchQuery);

				var pathParams = caseTypeId + "/" + caseInstanceId;

				_this.$scope.restClient.invoke(REST_URLS.CASE_ATTACHMENTS_POST,function(response) {
					var caseAttachments = {};
					if (response && response.caseAttachments) {
						caseAttachments = response.caseAttachments;
						if (Object.prototype.toString.call(caseAttachments) != '[object Array]') {
							caseAttachments = new Array();
							caseAttachments.push(response.caseAttachments);
						}
					} else {
						caseAttachments = {};
					}

					_this.$scope.caseAttachments = caseAttachments;
					_this.$scope.caseAttachmentsTotalCount = response.totalRecords;
					_this.$scope.caseAttachmentsExisting = caseAttachments;
				},
				function() {
					_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR,MessageConstants.RESTCALL_ERROR  +  REST_URLS.CASE_ATTACHMENTS_POST.url);
				}, null, searchQueryJSON, _this.$scope, pathParams);
			};
	   		
			/**
			 * Get case Activity attachments
			 * @param activityInstanceId
			 * @param pageNumber
			 * @param pageSize
			 */
			this.$scope.getCaseActivityAttachments = function(activityInstanceId, pageNumber, pageSize) {
				var searchQuery = {};
				searchQuery["pageSize"] = pageSize;
				searchQuery["pageNum"] = pageNumber;
				searchQuery["pageCountReq"] = "true";
				searchQuery["includeBusinessData"] = "false";
				var searchQueryJSON = JSON.stringify(searchQuery);
				
				//reset attachments
				_this.$scope.attachments={};
				
				var pathParams = activityInstanceId;
				_this.restClient.invoke(REST_URLS.CASE_TASK_ATTACHMENTS, function(response) {
					var caseAttachments = {};
					if (response && response.caseAttachments) {
						caseAttachments = response.caseAttachments;
						if (_this.$scope.utilService.getType(response.caseAttachments) == 'OBJECT'){
							caseAttachments = new Array();
							caseAttachments.push(response.caseAttachments);
						}
					} else {
						caseAttachments = {};
					}

					_this.$scope.attachments = caseAttachments;
					_this.$scope.caseActivityAttachmentsTotalCount = response.totalRecords;
					_this.$scope.caseActivityAttachmentsExisting = caseAttachments;

				},
				function() {
					_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.CASE_TASK_ATTACHMENTS.url,"source":_this.$scope.instance});
				}, null, searchQueryJSON, _this.$scope, pathParams);
			};
			
	   		this.$scope.getTaskAttachmentsCount = function(taskId) {
	   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTaskAttachmentsCount()"));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
	   			
	   			  var attachmentCountURL = {};
	   			  attachmentCountURL.url =  REST_URLS.GET_TASK_ATTACHMENTS_COUNT.url + "/" + taskId +"/"+"count";
	   			  attachmentCountURL.method = REST_URLS.GET_TASK_ATTACHMENTS_COUNT.method;
	   			  attachmentCountURL.isArray = REST_URLS.GET_TASK_ATTACHMENTS_COUNT.isArray;
	   			  attachmentCountURL.headers = REST_URLS.GET_TASK_ATTACHMENTS_COUNT.headers;
	   			  attachmentCountURL.serverType = REST_URLS.GET_TASK_ATTACHMENTS_COUNT.serverType;
	   			  
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", attachmentCountURL.url));
	   			
	   			  _this.restClient.invoke(attachmentCountURL, function(response) {	
	   				  _this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",attachmentCountURL.url).replace("{1}", JSON.stringify(response)));
	   					
	   			  		if(response && response.message)
	   			  			var count = response.message;
	   			  		else
	   			  			var count = 0;
	   			  		
	   			  		_this.$scope.taskAttachmentsTotalCount=count;
	   			  			   						
	   				}, function(response,status,headers,config) {
	   					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", attachmentCountURL.url).replace("{1}", JSON.stringify(response)));
	   				}, "", "", _this.$scope, JS.NULL);
	   			  _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTaskAttachmentsCount()"));
	   		};
	   		
	   		this.$scope.deleteTaskAttachment = function(attachmentID){	
   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","deleteTaskAttachment()"));
   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "attachmentID").replace("{1}",JSON.stringify(attachmentID)));
	   			
	   		  var jsonData = {
	   					 "attachmentID": attachmentID
	   		  };
	   		  var dialogMessage = MessageConstants.DELETE_ATTACHMENT_MSG;
	   		  
	   		  _this.$scope.partialsLoaderService.launchConfirmDialog(dialogMessage, function() {
	   			  _this.$scope.showLoader = true;
	   		  
	   		       _this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.DELETE_TASK_ATTACHMENTS.url));
	   		      _this.restClient.invoke(REST_URLS.DELETE_TASK_ATTACHMENTS, function(response) {
	   		    	  _this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.DELETE_TASK_ATTACHMENTS.url).replace("{1}", JSON.stringify(response)));
	   		    	  _this.$scope.getTaskAttachments(_this.$scope.config.params.taskId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);
	   		    	_this.$scope.showLoader = false;
	   		      }, function(response,status,headers,config) {
	   		    	  _this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.DELETE_TASK_ATTACHMENTS.url).replace("{1}", JSON.stringify(response)));
	   		    	_this.$scope.showLoader = false;
	   		      }, [{
	   		          "name": "attachmentID",
	   		          "value": attachmentID
	   		      }], jsonData, _this.$scope, JS.NULL);
	   		  });
	   		  _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","deleteTaskAttachment()"));
	   		};
	   		
	   		this.$scope.deleteProcessAttachment = function(processInstanceId,attachmentID){	
	   			
	   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","deleteProcessAttachment()"));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "processInstanceId").replace("{1}",JSON.stringify(processInstanceId)));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "attachmentID").replace("{1}",JSON.stringify(attachmentID)));
	   			
	   			  var jsonData = {
	   						 "attachmentID": attachmentID
	   			};
	   			  var processId = processInstanceId;
	   			  var dialogMessage = MessageConstants.DELETE_ATTACHMENT_MSG;
	   			  _this.$scope.partialsLoaderService.launchConfirmDialog(dialogMessage, function() {
	   				  _this.$scope.showLoader = true;
	   			      
	   			      _this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.DELETE_TASK_ATTACHMENTS.url));
	   			      _this.restClient.invoke(REST_URLS.DELETE_TASK_ATTACHMENTS, function(response, status, headers, config,scope) {
	   			    	  _this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.DELETE_TASK_ATTACHMENTS.url).replace("{1}", JSON.stringify(response)));
	   			    	  _this.$scope.getProcessAttachments(processId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_ATTACHMENT_PAGE_SIZE);
	   			    	_this.$scope.showLoader = false;
	   			      }, function(response, status, headers, config,scope) {
	   			    	  _this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.DELETE_TASK_ATTACHMENTS.url).replace("{1}", JSON.stringify(response)));
	   			    	  _this.$scope.showLoader = false;
	   			      }, [{
	   			          "name": "attachmentID",
	   			          "value": attachmentID
	   			      }], jsonData, _this.$scope, null);
	   			  });
	   			  _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","deleteProcessAttachment()"));
	   		};
	   		
	   		this.$scope.deleteAttachment = function(type,id,attachmentID){
	   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","deleteAttachment()"));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "type").replace("{1}",JSON.stringify(type)));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "id").replace("{1}",JSON.stringify(id)));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "attachmentID").replace("{1}",JSON.stringify(attachmentID)));
	   			
	   			if(type=="plm"){
	   				_this.$scope.deleteProcessAttachment(id,attachmentID);
	   			}else if(type == "tlm"){
	   				_this.$scope.deleteTaskAttachment(attachmentID);
	   			}
	   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","deleteAttachment()"));
	   		};
	   	
		   	this.$scope.getAttachmentIcon = function(filename,source){ //WIDGET_TODO : Remove from root controller after all the dependencies are resolved.
		   		
		   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getAttachmentIcon()"));
		   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "filename").replace("{1}",JSON.stringify(filename)));
		   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		   		
		   		
		   		var splittedFilename = filename.split(".");
		   		var extension = splittedFilename[splittedFilename.length-1];
	
		   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "splittedFilename").replace("{1}",JSON.stringify(splittedFilename)));
		   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "extension").replace("{1}",JSON.stringify(extension)));
		   		
		   		_this.$scope.attachmentIcon = "bc-img-";
	
		   		if(FileExtensionConstant.AUDIO.indexOf(extension) > -1){
		   			_this.$scope.attachmentIcon = _this.$scope.attachmentIcon.concat(AttachmentImageConstant.AUDIO);
		   		}else if(FileExtensionConstant.VIDEO.indexOf(extension) > -1){
		   			_this.$scope.attachmentIcon = _this.$scope.attachmentIcon.concat(AttachmentImageConstant.VIDEO);
		   		}else if(FileExtensionConstant.CODE.indexOf(extension) > -1){
		   			_this.$scope.attachmentIcon = _this.$scope.attachmentIcon.concat(AttachmentImageConstant.CODE);
		   		}else if(FileExtensionConstant.IMAGE.indexOf(extension) > -1){
		   			_this.$scope.attachmentIcon = _this.$scope.attachmentIcon.concat(AttachmentImageConstant.IMAGE);
		   		}else if(FileExtensionConstant.PDF.indexOf(extension) > -1){
		   			_this.$scope.attachmentIcon = _this.$scope.attachmentIcon.concat(AttachmentImageConstant.PDF);
		   		}else if(FileExtensionConstant.ZIP.indexOf(extension) > -1){
		   			_this.$scope.attachmentIcon = _this.$scope.attachmentIcon.concat(AttachmentImageConstant.ZIP);
		   		}else if(FileExtensionConstant.TEXT.indexOf(extension) > -1){
		   			_this.$scope.attachmentIcon = _this.$scope.attachmentIcon.concat(AttachmentImageConstant.TEXT);
		   		}else if(FileExtensionConstant.WORD.indexOf(extension) > -1){
		   			_this.$scope.attachmentIcon = _this.$scope.attachmentIcon.concat(AttachmentImageConstant.WORD);
		   		}else if(FileExtensionConstant.EXCEL.indexOf(extension) > -1){
		   			_this.$scope.attachmentIcon = _this.$scope.attachmentIcon.concat(AttachmentImageConstant.EXCEL);
		   		}else if(FileExtensionConstant.PPT.indexOf(extension) > -1){
		   			_this.$scope.attachmentIcon = _this.$scope.attachmentIcon.concat(AttachmentImageConstant.PPT);
		   		}else{
		   			_this.$scope.attachmentIcon = _this.$scope.attachmentIcon.concat(AttachmentImageConstant.GENERIC);
		   		}
		   		
		   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getAttachmentIcon()").replace("{1}",JSON.stringify(_this.$scope.attachmentIcon)));
		   		return _this.$scope.attachmentIcon;
		   	};
	   	
		   	this.$scope.launchAttachmentModal = function(uuid) { 
		   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchAttachmentModal()"));
		   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",JSON.stringify(uuid)));
		   		
		   		_this.$scope.attachments=[{id: 'taskattachment1'}];
		   			
		   		var attachmentContainer=jQuery("#acr-attachments-" +uuid);
		   		if(!attachmentContainer.hasClass("in")){
		   			attachmentContainer.addClass("in");
		   		}   
		   		 
		   		jQuery('#gadgetAttachmentModal-'+uuid).modal({
		               backdrop: false,
		               keyboard: true,
		               show: false
		           });
			   	jQuery('#gadgetAttachmentModal-'+uuid).modal();
			   	_this.$scope.showLoader = false;
			   	_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchAttachmentModal()"));
		   	};
	   	
		   	this.$scope.removeAttachment = function(index,source){
		   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","removeAttachment()"));
		   		
		   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "index").replace("{1}",JSON.stringify(index)));
		   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		   		
		   		if(source == "tlm" && _this.$scope.attachments.length >1){
		   			_this.$scope.attachments.splice(index, 1);
		   		}else if(source == "plm" && _this.$scope.processAttachments.length>1){
		   			_this.$scope.processAttachments.splice(index, 1);
		   		}else if(source == "clm" && _this.$scope.caseAttachments.length>1){
		   			_this.$scope.attachments.splice(index, 1);
		   		}else if(source == "activity" && _this.$scope.caseAttachments.length>1){
		   			_this.$scope.attachments.splice(index, 1);
		   		}
		   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","removeAttachment()"));
		   	};
	   	
		   	this.$scope.closeAttachmentModal = function(uuid) { 
		   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","closeAttachmentModal()"));
		   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",JSON.stringify(uuid)));
		   		jQuery("#gadgetAttachmentModal-"+uuid).modal("hide");
		   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","closeAttachmentModal()"));
		     };
	     
		     this.$scope.addNewAttachment = function() { 
		    	 _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","addNewAttachment()"));
		    	 
		   		var attachmentLength = _this.$scope.attachments.length;
		   		
		   		if( attachmentLength< parseInt(NUMERIC_CONSTANT.MAX_ATTACHMENT)){
		   			var newAttachmentId = attachmentLength+1;
		   			_this.$scope.attachments.push({'id':'taskattachment'+newAttachmentId});
		   		}
		   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "attachments").replace("{1}",JSON.stringify(_this.$scope.attachments)));
		   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","addNewAttachment()"));
		   	 };
	   	
		   	this.$scope.addTaskAttachment = function() { 
		   		
		   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","addTaskAttachment()"));
		   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "numOfAttachments").replace("{1}",JSON.stringify(_this.$scope.numOfAttachments)));
		   		
		   		// jQuery("#attachDiv").hide(); SBP-727(Issue2)
		   		_this.$scope.showLoader = true;
		   		_this.$scope.numOfAttachments = _this.$scope.attachments.length;
		   		if(_this.$scope.taskAttachmentsExisting){
		   			_this.$scope.pageSize = _this.$scope.taskAttachmentsExisting.length + _this.$scope.numOfAttachments;					
		   		}else{
		   			_this.$scope.pageSize = _this.$scope.numOfAttachments;
		   		}
		   		
		   		for(var i = 0; i < _this.$scope.attachments.length; i++){
			   		if(_this.$scope.attachments[i].file == JS.EMPTY){
			   			_this.$scope.showLoader = false;
			   			var alertMessage=MessageConstants.EMPTY_ATTACHMENT;			
			   			_this.$scope.partialsLoaderService.launchAlertBox(alertMessage);
			   			return;
			   		}
		   		}
		   		
		   		var isFilesValidPayload = _this.$scope.utilService.validateFileSize(_this.$scope.attachments);
		   		
		   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isFilesValid").replace("{1}",JSON.stringify(isFilesValidPayload)));
		   		
		   		if(isFilesValidPayload.isFilesValid){
		   			for (var i = 0; i < _this.$scope.attachments.length; i++) {
		   				var file = _this.$scope.attachments[i].file;
		   				var name = _this.$scope.attachments[i].name;
		   	        
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "file").replace("{1}",JSON.stringify(file)));
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "name").replace("{1}",JSON.stringify(name)));
		   				
		   				if(typeof file !=JS.EMPTY_STRING){
		   					if(name==JS.EMPTY){
		   						name = file.name;
		   					}else{
		   						var ext = file.name.split(/[\s.]+/);
		   						name = name.concat(".").concat(ext[ext.length-1]);
		   					}
		   					_this.$scope.postAttachments(file,name,_this.$scope.config.params.taskId);
		   				}
		   			}
		   		}else{
		   			_this.$scope.showLoader = false;
		   			_this.$scope.partialsLoaderService.launchAlertBox(isFilesValidPayload.message);
		   			return;
		   		}
		   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","addTaskAttachment()"));
		   				
		   	};
	   		
	   		this.$scope.postAttachments = function(file,name,taskId){ 
	   			  
	   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","postAttachments()"));
	   			
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "file").replace("{1}",JSON.stringify(file)));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "name").replace("{1}",JSON.stringify(name)));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
	   			
	   			
	   		  	var reader = new FileReader();
	   		  	if (file) {
	   			    reader.readAsBinaryString(file);
	   			}
	   		  	
	   			reader.onload = function(){
	   				var binaryData = reader.result;
	   			 
	   			var encodedData = btoa(binaryData);
	   			
	   			var comment = MessageConstants.SUCCESS_ADDATTACHMENT_MESSAGE.concat(file.name);
	   			
	   			var jsonData = {
	   				"html":"false",
	   				"text":comment,
	   				"attachments":[{"name":name,
	   								 "base64Data":encodedData,
	   								 "fileName":file.name}]
	   				};
	   			var attachmentURL = {};
				if(TESource === 'MWS'){				
					attachmentURL = angular.copy(REST_URLS.ADD_TASK_ATTACHMENTS);
					attachmentURL.url =  REST_URLS.ADD_TASK_ATTACHMENTS.url + "/" + taskId+"/"+"comments";
				} else { // For IS Task Engine
					attachmentURL = angular.copy(REST_URLS.ADD_TASK_ATTACHMENTS_IS);
					attachmentURL.url =  REST_URLS.ADD_TASK_ATTACHMENTS_IS.url + "/" + taskId;
				}
	   			 
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "jsonData").replace("{1}",JSON.stringify(jsonData)));
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", attachmentURL.url));
	   			
	   			_this.restClient.invoke(attachmentURL, function(response) {				  
	   				  _this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", attachmentURL.url).replace("{1}", JSON.stringify(response)));
	   				  _this.$scope.numOfAttachments = _this.$scope.numOfAttachments-1;	
	   				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "numOfAttachments").replace("{1}",JSON.stringify(_this.$scope.numOfAttachments )));
	   				  	if(_this.$scope.numOfAttachments == 0){
	   				  		_this.$scope.getTaskAttachments(_this.$scope.config.params.taskId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);
	   				  		_this.$scope.showLoader = true;
	   						jQuery("#attachDiv").show();

	   				  	}					
	   				}, function(response,status,headers,config) {
	   					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", attachmentURL.url).replace("{1}", JSON.stringify(response)));
	   					_this.eventBus.fireEvent(NotificationConstants.ERROR, MessageConstants.RESTCALL_ERROR +attachmentURL.url);
	   				}, "", jsonData, _this.$scope, JS.NULL);
	   			};
	   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","postAttachments()"));
	   	     };
	   	
		   	  this.$scope.onFileSelect = function($files,$index){
		   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","onFileSelect()"));
		   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "$files").replace("{1}",JSON.stringify($files)));
		   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "$index").replace("{1}",JSON.stringify($index)));
		   		
		   		    for (var i = 0; i < $files.length; i++) {
		   		    	var file = $files[i];
		   		    	_this.$scope.attachments[$index].file=file;
		   		      }
	   		    _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","onFileSelect()"));
		   	  };
	   		
		   		this.$scope.launchProcessAttachmentModal = function(uuid) {
		   			
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchProcessAttachmentModal()"));
		   			
		   			_this.$scope.processAttachments=[{id: 'taskProcessAttachment1',taskId:''}];
	
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "processAttachments").replace("{1}",JSON.stringify(_this.$scope.processAttachments)));
		   			_this.$scope.getAllTaskIdForProcess(_this.$scope.config.params.taskId,true);
		   			 
		   			jQuery('#gadgetProcessAttachmentModal-'+uuid).modal({
		   	            backdrop: false,
		   	            keyboard: true,
		   	            show: false
		   	        });
		   			
		   			jQuery('#gadgetProcessAttachmentModal-'+uuid).modal();
		   			_this.$scope.isProcessAttachmentLoading = false;
		   			
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchProcessAttachmentModal()"));
		   		};
		   		
		   		this.$scope.getAllTaskIdForProcess = function(processInstanceId,isAll){
		   			
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getAllTaskIdForProcess()"));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "processInstanceId").replace("{1}",JSON.stringify(processInstanceId)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isAll").replace("{1}",JSON.stringify(isAll)));

		   			_this.$scope.getQuickLinksTLM(processInstanceId,undefined,undefined,isAll); // For Tasks
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getAllTaskIdForProcess()"));
		   		};
	   		
		   		this.$scope.getQuickLinksTLM = function(processInstanceId,pageNumber,pageSize,isAll,isLoadMore) {
		   			
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getQuickLinksTLM()"));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "processInstanceId").replace("{1}",JSON.stringify(processInstanceId)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNumber").replace("{1}",JSON.stringify(pageNumber)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}",JSON.stringify(pageSize)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isAll").replace("{1}",JSON.stringify(isAll)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isLoadMore").replace("{1}",JSON.stringify(isLoadMore)));
		   			
		   			
		   			pageNumber = parseInt(pageNumber);
		   			pageSize = parseInt(pageSize);
		   			
		   			var loadingShowMore = false;
		   			if(!(Number.isNaN(pageNumber) &&  Number.isNaN(pageSize))){
		   				//_this.$scope.tlmService.initPLMQLTaskPageProperty(pageNumber,pageSize);
		   				_this.$scope.QLTasksPageNumber = pageNumber;
		   				_this.$scope.QLTasksPageSize = pageSize;
		   			}else if(!isAll && !isLoadMore){
		   				_this.$scope.QLTasksPageNumber = INSTANCE_DETAILS_CONSTANTS.QL_DEFAULT_PAGENUMBER;
		   				_this.$scope.QLTasksPageSize = INSTANCE_DETAILS_CONSTANTS.QL_DEFAULT_PAGESIZE;
		   			}
		   			var queryParam = [{"name" : "processInstanceID","value" : processInstanceId},
		   							   {"name" : "pageNumber","value" : _this.$scope.QLTasksPageNumber},
		   							   {"name" : "includeBusinessData","value" : true},
		   							   {"name" : "pageSize","value" : _this.$scope.QLTasksPageSize}];
		   			
		   			if(isAll || isLoadMore){
		   				queryParam = queryParam.slice(0,1);
		   			}
		   			
		   			var all = isAll;
		   			var loadMore = isLoadMore;
		   			
		   			
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.PROCESS_TASK_INSTANCE_LIST_GET.url));
		   			
		   			_this.restClient.invoke(REST_URLS.PROCESS_TASK_INSTANCE_LIST_GET,
		   				function(response, status, headers, config,scope) {
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.PROCESS_TASK_INSTANCE_LIST_GET.url).replace("{1}", JSON.stringify(response)));
		   				    if(all && response && response.tasks){
		   				    	_this.$scope.loadProcessTaskCallback(response.tasks);
		   				    }
		   				},function(response, status, headers, config, scope) {
		   					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.PROCESS_TASK_INSTANCE_LIST_GET.url).replace("{1}", JSON.stringify(response)));
		   				},queryParam, "", _this.$scope);
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getQuickLinksTLM()"));
		   		};
	   		
		   		this.$scope.loadProcessTaskCallback = function(tasks){
	
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadProcessTaskCallback()"));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tasks").replace("{1}",JSON.stringify(tasks)));
		   			
		   			if(tasks){
		   				var processTaskMap = [];
		   				for(var i=0;i<tasks.length;i++){
		   					var processTaskValue = [];
		   					processTaskValue.push(tasks[i].id);
		   					
		   					var TASK_TYPE_DEFAULT_VALUE = _this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.TASKTYPE_DEFAULT_ID);
			   					if(TASK_TYPE_DEFAULT_VALUE== TASK_ID_DISPLAY_CONSTANT.TASK_ID){
			   						_this.$scope.taskSelectBoxLabel = _this.$scope.sharedService.i18n.SBPCORI1012;
									if(processTaskMap[tasks[i].id] && processTaskMap[tasks[i].id].length >0){
										processTaskValue.push.apply(processTaskValue,processTaskMap[tasks[i].id]);
									}
									processTaskMap[tasks[i].id] = processTaskValue;
								}else if(TASK_TYPE_DEFAULT_VALUE== TASK_ID_DISPLAY_CONSTANT.CUSTOM_ID){
									_this.$scope.taskSelectBoxLabel = _this.$scope.sharedService.i18n.SBPCORI0961;
									if(processTaskMap[tasks[i].customTaskID] && processTaskMap[tasks[i].customTaskID].length >0){
										if(tasks[i].customTaskID  && tasks[i].customTaskID != "")
											processTaskValue.push.apply(processTaskValue,processTaskMap[tasks[i].customTaskID]);
										else
											processTaskValue.push.apply(processTaskValue,processTaskMap[tasks[i].id]);
									}
									if(tasks[i].customTaskID  && tasks[i].customTaskID != "")
										processTaskMap[tasks[i].customTaskID] = processTaskValue;
									else
										processTaskMap[tasks[i].id] = processTaskValue;
								}else if(TASK_TYPE_DEFAULT_VALUE== TASK_ID_DISPLAY_CONSTANT.TASK_NAME){
									_this.$scope.taskSelectBoxLabel = _this.$scope.sharedService.i18n.SBPCORI0775;
									if(processTaskMap[tasks[i].name] && processTaskMap[tasks[i].name].length >0){
										if(tasks[i].name && tasks[i].name != "")
											processTaskValue.push.apply(processTaskValue,processTaskMap[tasks[i].name]);
										else
											processTaskValue.push.apply(processTaskValue,processTaskMap[tasks[i].id]);
									}
									if(tasks[i].name && tasks[i].name != "")
										processTaskMap[tasks[i].name] = processTaskValue;
									else
										processTaskMap[tasks[i].id] = processTaskValue;
								}
		   				}
		   				
		   				var keys = Object.keys(processTaskMap);
		   				for(var i=0;i<keys.length;i++){
		   					processTaskMap[keys[i]] = processTaskMap[keys[i]].join();
		   				}
		   			
		   				_this.$scope.allProcessTasksMap = processTaskMap;
		   				_this.$scope.allProcessTasksKeys = Object.keys(processTaskMap);
		   				
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "allProcessTasksMap").replace("{1}",JSON.stringify(_this.$scope.allProcessTasksMap)));
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "allProcessTasksKeys").replace("{1}",JSON.stringify(_this.$scope.allProcessTasksKeys)));
		   				
		   				_this.$scope.allAttachmentsMap = processTaskMap;
		   				_this.$scope.allAttachmentKeys = Object.keys(processTaskMap);
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "allAttachmentsMap").replace("{1}",JSON.stringify(_this.$scope.allAttachmentsMap)));
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "allAttachmentKeys").replace("{1}",JSON.stringify(_this.$scope.allAttachmentKeys)));
		   				
		   			}
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","loadProcessTaskCallback()"));
		   		};
	   		
		   	   this.$scope.closeProcessAttachmentModal = function(uuid) {
		   		    _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","closeProcessAttachmentModal()"));
		   			jQuery("#gadgetProcessAttachmentModal-"+uuid).modal("hide");
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","closeProcessAttachmentModal()"));
		   	   };
	   	   
		   	   this.$scope.addNewProcessAttachment = function() {
		   		 _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","addNewProcessAttachment()"));
		   		
		   			var attachmentLength = _this.$scope.processAttachments.length;
		   			
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "attachmentLength").replace("{1}",JSON.stringify(attachmentLength)));
		   			if( attachmentLength< parseInt(NUMERIC_CONSTANT.MAX_ATTACHMENT)){
		   				var newAttachmentId = attachmentLength+1;
		   				_this.$scope.processAttachments.push({'id':'taskProcessAttachment'+newAttachmentId,'taskId':''});
		   			}

		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "processAttachments").replace("{1}",JSON.stringify(_this.$scope.processAttachments)));
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","addNewProcessAttachment()"));
		   		};
	   		
		   		this.$scope.addProcessAttachment = function(uuid) {
		   			
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","addProcessAttachment()"));
		   			
		   			var _uuid = uuid;
		   			var pId = _this.$scope.config.params.taskId;
		   			_this.$scope.isProcessAttachmentLoading = true;
		   			_this.$scope.numOfProcessAttachments = _this.$scope.processAttachments.length;

		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "numOfProcessAttachments").replace("{1}",JSON.stringify(_this.$scope.numOfProcessAttachments)));
		   			
		   			if(_this.$scope.processAttachmentsExisting){
		   				_this.$scope.pageSize = _this.$scope.processAttachmentsExisting.length+_this.$scope.numOfProcessAttachments;					
		   			}else{
		   				_this.$scope.pageSize = _this.$scope.numOfProcessAttachments;
		   			}
		   			
		   			for(var i = 0; i < _this.$scope.processAttachments.length; i++){
		   				if(_this.$scope.processAttachments[i].file == undefined){
		   				    _this.$scope.partialsLoaderService.launchAlertBox(MessageConstants.EMPTY_ATTACHMENT);
		   				    _this.$scope.isProcessAttachmentLoading = false;
		   					return;
		   				}
		   				
		   				var attachmentArray = [];
		   				attachmentArray.push(_this.$scope.processAttachments[i]);
		   				var isFilesValidPayload =  _this.$scope.utilService.validateFileSize(attachmentArray);
		   				if(!isFilesValidPayload.isFilesValid){
		   					_this.$scope.partialsLoaderService.launchAlertBox(isFilesValidPayload.message);
		   					return;
		   				}
		   				
		   				if(_this.$scope.processAttachments[i].taskId.length <=0){
							var message = "";
							var TASK_TYPE_DEFAULT_VALUE = _this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.TASKTYPE_DEFAULT_ID);
							
							if( TASK_TYPE_DEFAULT_VALUE == TASK_ID_DISPLAY_CONSTANT.TASK_ID){
								message = MessageConstants.EMPTY_TASK_ID;
							}else if(TASK_TYPE_DEFAULT_VALUE == TASK_ID_DISPLAY_CONSTANT.CUSTOM_ID){
								message = MessageConstants.EMPTY_CUSTOM_ID;
							}else if(TASK_TYPE_DEFAULT_VALUE == TASK_ID_DISPLAY_CONSTANT.TASK_NAME){
								message = MessageConstants.EMPTY_TASK_NAME;
							}
							_this.$scope.partialsLoaderService.launchAlertBox(message);
						    _this.$scope.isProcessAttachmentLoading = false;
							return;
						}
		   				
		   			}
		   			
		   			
		   			
		   			var queryParam = [{"name" : "processInstanceID","value" : pId},
		   							   {"name" : "pageNumber","value" : INSTANCE_DETAILS_CONSTANTS.ALL},
		   							   {"name" : "pageSize","value" : INSTANCE_DETAILS_CONSTANTS.ALL}];
		   			
		   			var invalidAttachments = false;
		   			
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "queryParam").replace("{1}",JSON.stringify(queryParam)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.PROCESS_TASK_INSTANCE_LIST_GET.url));
		   			_this.restClient.invoke(REST_URLS.PROCESS_TASK_INSTANCE_LIST_GET,
		   					function(response, status, headers, config,scope) {
		   						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.PROCESS_TASK_INSTANCE_LIST_GET.url).replace("{1}", JSON.stringify(response)));
		   						if (response && response.tasks) {
		   							var value = response.tasks;
		   							
		   							
		   								for (var i = 0; i < _this.$scope.processAttachments.length; i++) {
		   									var attachmentTaskIdList = [];
		   									
		   									var file = _this.$scope.processAttachments[i].file;
		   									var name = _this.$scope.processAttachments[i].name;
		   						        
		   						        							
		   									for(var j = 0; j< _this.$scope.processAttachments[i].taskId.length;j++){
		   										var tIds = _this.$scope.processAttachments[i].taskId[j];
		   										if(tIds.indexOf(",") >0){
		   											tIds =  tIds.split(",");
		   											attachmentTaskIdList.push.apply(attachmentTaskIdList,tIds);
		   										}else{
		   											attachmentTaskIdList.push(tIds);
		   										}
		   									}
		   									
		   									_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "attachmentTaskIdList").replace("{1}",JSON.stringify(attachmentTaskIdList)));
		   									
		   									if(typeof file !="undefined"){
		   										if(name==undefined){
		   											name = file.name;
		   										}else{
		   											var ext = file.name.split(/[\s.]+/);
		   											name = name.concat(".").concat(ext[ext.length-1]);
		   										}
		   										if(attachmentTaskIdList && attachmentTaskIdList.length >0){
		   											_this.$scope.postProcessAttachments(file,name,pId,attachmentTaskIdList);
		   										}else{
		   											_this.eventBus.fireEvent(NotificationConstants.ERROR,_this.$scope.processAttachments[i].taskId +MessageConstants.TASK_NOT_ASSOCIATED);
		   											invalidAttachments = true;
		   										}
		   									}
		   								}
		   							
		   						}else{
		   							_this.eventBus.fireEvent(NotificationConstants.ERROR,MessageConstants.INVALID_PROCESS_TASK);
		   							invalidAttachments = true;
		   						}
		   					if(!invalidAttachments){
		   						_this.$scope.closeProcessAttachmentModal(_uuid);
		   					}	
		   				},function(response, status, headers, config,scope) {
		   					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.PROCESS_TASK_INSTANCE_LIST_GET.url).replace("{1}", JSON.stringify(response)));
		   					_this.eventBus.fireEvent(NotificationConstants.ERROR, MessageConstants.RESTCALL_ERROR +PROCESS_TASK_INSTANCE_LIST_GET.url);
		   					_this.$scope.closeProcessAttachmentModal(_uuid);
		   				},queryParam, "", _this.$scope);
		   			
		   			
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","addProcessAttachment()"));
		   					
		     		};
	     		
		     		this.$scope.postProcessAttachments = function(file,name,processInsanceId,attachmentTaskIdList){
		     		  
		     			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","postProcessAttachments()"));
		     			
		     			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "file").replace("{1}",JSON.stringify(file)));
		     			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "name").replace("{1}",JSON.stringify(name)));
		     			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "processInsanceId").replace("{1}",JSON.stringify(processInsanceId)));
		     			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "attachmentTaskIdList").replace("{1}",JSON.stringify(attachmentTaskIdList)));
		     			
		     			
		     			
		     			var pId = processInsanceId;
			   		  	var reader = new FileReader();
			   		  	if (file) {
			   			    reader.readAsBinaryString(file);
			   			}
		   		  	
			   			reader.onload = function(){
			   				var binaryData = reader.result;
			   				 
			   				var encodedData = btoa(binaryData);
			   				
			   				var comment = MessageConstants.SUCCESS_ADDATTACHMENT_MESSAGE.concat(file.name);
			   				
			   				var jsonData = {
			   					"html":"false",
			   					"text":comment,
			   					"attachments":[{"name":name,
			   									 "base64Data":encodedData,
			   									 "fileName":file.name}]
			   					};
			   			
			   				_this.$scope.pageSize = _this.$scope.pageSize + attachmentTaskIdList.length -1;
			   				
			   				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "jsonData").replace("{1}",JSON.stringify(jsonData)));
			   				
			   				
			   				for(var i=0; i<attachmentTaskIdList.length;i++){
			   					
			   					 var attachmentURL = angular.copy(REST_URLS.ADD_TASK_ATTACHMENTS);
			   					  attachmentURL.url =  REST_URLS.ADD_TASK_ATTACHMENTS.url + "/" + attachmentTaskIdList[i] +"/"+"comments";
			   					 
			   					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", attachmentURL.url));
			   					
			   					  _this.restClient.invoke(attachmentURL, function(response) {	
			   						  _this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", attachmentURL.url).replace("{1}", JSON.stringify(response)));
			   						  _this.$scope.isProcessAttachmentLoading = false;
			   						  if(response.error){
			   						  		_this.eventBus.fireEvent(NotificationConstants.ERROR,response.error);
			   						  		return;
			   						  	}
			   						  _this.$scope.numOfProcessAttachments = _this.$scope.numOfProcessAttachments-1;		
			   						  
			   						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "numOfProcessAttachments").replace("{1}",JSON.stringify(_this.$scope.numOfProcessAttachments)));
			   						  	if(_this.$scope.numOfProcessAttachments == 0){
			   						  		_this.$scope.getProcessAttachments(pId,1,PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);	
		//	   						  		_this.$scope.getComments(pId,1,10);
			   						  	}
			   						  	
			   						}, function(response) {
			   							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", attachmentURL.url).replace("{1}", JSON.stringify(response)));
			   							_this.eventBus.fireEvent(NotificationConstants.ERROR, MessageConstants.RESTCALL_ERROR +attachmentURL.url);
			   						}, "", jsonData, _this.$scope, null);
			   				  
			   				}  
			   			};
			   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","postProcessAttachments()"));
	     			};
	     			
	     			/**
	     			 * Add case attachments
	     			 */
	     			this.$scope.addCaseAttachment = function() {
	     				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","addCaseAttachment()"));
						_this.$scope.isCaseAttachmentLoading = true;
						_this.$scope.numOfCaseAttachments = _this.$scope.attachments.length;
						var caseAttachments = _this.$scope.attachments;
						for(var i = 0; i < caseAttachments.length; i++){
							if(caseAttachments[i].file == undefined ){
								var alertMessage=MessageConstants.EMPTY_ATTACHMENT;			
								_this.$scope.partialsLoaderService.launchAlertBox(alertMessage);
								return;
							}
						}
						var isFilesValid = _this.$scope.utilService.validateFileSize(caseAttachments);									
						if(isFilesValid){
							//Payload for attachment
							var relatedTo = {};
							if(_this.$scope.config.params.type == 'clm'){
								relatedTo["typeAttribute"] = _this.$scope.config.params.caseTypeId;
								relatedTo["content"] = _this.$scope.config.params.caseInstanceId;
							} else if(_this.$scope.config.params.type == 'activity'){
								relatedTo["typeAttribute"] = "tasks";
								relatedTo["content"] = _this.$scope.config.params.instanceId;
							}
							var category = {};
							category["content"] = "18";
	
							var caseAttachment = {};
							caseAttachment["visibleToCustomer"] = "1";
							caseAttachment["relatedTo"] = relatedTo;
							caseAttachment["category"] = category;
							
							var invalidAttachments = false;
							
							for(var i in caseAttachments){
								if(caseAttachments.hasOwnProperty(i)){
									var file = caseAttachments[i].file;
									_this.$scope.processCaseAttachment(file, caseAttachment);
								}
							}
						}
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","addCaseAttachment()"));
	     			};
	     			
	     			/**
	     			 * Process case attachments
	     			 */
	     			this.$scope.processCaseAttachment = function(file, caseAttachment){
	     				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","processCaseAttachment()"));
			  			var reader = new FileReader();
					    reader.readAsBinaryString(file);
					    //reader callback
					    reader.onload = function(){
					    	var binaryData = reader.result;
					    	var encodedData = btoa(binaryData);
					    	var comment = MessageConstants.SUCCESS_ADDATTACHMENT_MESSAGE.concat(file.name);
						
					    	caseAttachment["description"] = file.name;
					    	caseAttachment["title"] = file.name;
					    	caseAttachment["fileField"] = file.name;
					    	caseAttachment["base64FileData"] = encodedData;
					    	_this.$scope.showLoader = true;
					    	_this.$scope.restClient.invoke(REST_URLS.CASE_ATTACHMENTS_UPLOAD_POST, function(response, status, headers, config, scope) {
				    			_this.$scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.FILE_UPLOAD_SUCCESS_NOTIFICATION);
				    			_this.$scope.showLoader = false;
				    			if(_this.$scope.config.params.type=='clm'){
				    				_this.$scope.getCaseAttachments(_this.$scope.config.params.caseTypeId,_this.$scope.config.params.caseInstanceId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);
				    			} else if(_this.$scope.config.params.type=='activity'){
				    				_this.$scope.getCaseActivityAttachments(_this.$scope.config.params.instanceId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);
				    			}
				    			
					    	},function(response, status, headers, config, scope) {
					    		_this.$scope.showLoader = false;
								_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR, MessageConstants.RESTCALL_ERROR  + REST_URLS.CASE_ATTACHMENTS_UPLOAD_POST.url);
							},"", JSON.stringify(caseAttachment), _this.$scope);
						
						};
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","processCaseAttachment()"));
			  		};
			  		
			  		/**
			  		 * Delete case attachment
			  		 * @param fileFieldId
			  		 */
			  		this.$scope.deleteCaseAttachment = function(fileFieldId){
			  			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","deleteCaseAttachment()"));
						  var dialogMessage = MessageConstants.DELETE_ATTACHMENT_MSG;
						  _this.$scope.partialsLoaderService.launchConfirmDialog(dialogMessage, function() {
						      _this.$scope.showLoader = true;
						      _this.$scope.restClient.invoke(REST_URLS.CASE_ATTACHMENT_DELETE, function(response, status, headers, config,scope) {
						    	  _this.$scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.FILE_DELETION_SUCCESS_NOTIFICATION);
						    	  if(_this.$scope.config.params.type=='clm'){
						    		  _this.$scope.getCaseAttachments(_this.$scope.config.params.caseTypeId,_this.$scope.config.params.caseInstanceId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);  
						    	  } else {
						    		  _this.$scope.getCaseActivityAttachments(_this.$scope.config.params.instanceId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);
						    	  }
						    	  
						    	  _this.$scope.showLoader = false;
						      }, function(response, status, headers, config,scope) {
						    	  _this.$scope.showLoader = false;
						          _this.$scope.eventBus.fireEvent(NotificationConstants.ERROR, MessageConstants.RESTCALL_ERROR  +REST_URLS.CASE_ATTACHMENT_DELETE.url);
						      },"" , "", _this.$scope, fileFieldId);
						      jQuery("#attachmentDialogModal").modal("hide");
						  });
						  _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","deleteCaseAttachment()"));
					};
					
					/**
			  		 * Delete case attachment
			  		 * @param fileFieldId
			  		 */
			  		this.$scope.deleteCaseActivityAttachment = function(fileFieldId){
			  			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","deleteCaseAttachment()"));
						  var dialogMessage = MessageConstants.DELETE_ATTACHMENT_MSG;
						  _this.$scope.partialsLoaderService.launchConfirmDialog(dialogMessage, function() {
							  _this.$scope.showLoader = true;
						      _this.$scope.restClient.invoke(REST_URLS.CASE_ATTACHMENT_DELETE, function(response, status, headers, config,scope) {
						    	  _this.$scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.FILE_DELETION_SUCCESS_NOTIFICATION);
						    	  _this.$scope.getCaseActivityAttachments(_this.$scope.config.params.caseInstanceId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);
						    	  _this.$scope.showLoader = false;
						      }, function(response, status, headers, config,scope) {
						    	  _this.$scope.showLoader = false;
						          _this.$scope.eventBus.fireEvent(NotificationConstants.ERROR, MessageConstants.RESTCALL_ERROR  +REST_URLS.CASE_ATTACHMENT_DELETE.url);
						      },"" , "", _this.$scope, fileFieldId);
						      jQuery("#attachmentDialogModal-").modal("hide");
						  });
						  _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","deleteCaseAttachment()"));
					};
					
			   	  this.$scope.onFileSelectProcess = function($files,$index){
				   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","onFileSelectProcess()"));
			   		
			   		    for (var i = 0; i < $files.length; i++) {
			   		    	var file = $files[i];
			   		    	_this.$scope.processAttachments[$index].file=file;
			   		    }
		   		    _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "processAttachments").replace("{1}",JSON.stringify(_this.$scope.processAttachments)));
		   		    _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","onFileSelectProcess()"));
			   	  };
	       }catch(exception){
	          console.error("Gadget Exception in defineScope block of attachments_0EC66CE6_FFD7_1033_9FD5_1_Controller: "+exception);
	       }  
       },
});
/*
* Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
*/
attachments_0EC66CE6_FFD7_1033_9FD5_1_Controller.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','config','RootService','UtilService','LocalizationService','SharedService','PartialsLoaderService'];