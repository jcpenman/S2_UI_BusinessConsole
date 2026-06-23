// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
* activityStream
* 
* This function provides an AngularJS Controller for the gadget. It should contain the business logic to control the flow of the data in the gadget. 
* Refer to https://docs.angularjs.org/guide/controller
*/
     var activityStream_0EC66CE3_FFD7_1033_A6B4_1_Controller = BaseController.extend({
       /** Constructor function to handle the initialization of the controller. 
       */
       init : function($scope, restClient,eventBus,log,config,permissionService,activityStreamService,GadgetService, RootService, 
    		   tlmService, UtilService, LocalizationService,SharedService,PeoplePickerService,PartialsLoaderService, ListManagementService) {
       try{
              /*
              * Initialize the BaseController with the $scope, eventBus and restClient object 
              */
              this._super($scope,eventBus,restClient);
              this.$scope.config = config;
              this.$scope.restClient = restClient;
              this.$scope.eventBus = eventBus;
              this.$scope.$log = log;
              this.$scope.sharedService = SharedService;
              this.$scope.partialsLoaderService = PartialsLoaderService;
              this.$scope.lmService = ListManagementService;
              /* Initialize scope functions here, if required.
               * 
              */
              
              if(!config.params)
	    			config.params = {};
	    		$scope.activityStreamService = activityStreamService;
	    		$scope.gadgetService = GadgetService;
	    		$scope.permissionService = permissionService;
	    		$scope.noOfCommentPerTask = 5;
	    		$scope.noOfCommentPerContainer = 5;
	    		$scope.noOfContainerPerCall = 10;
	    		$scope.rootService = RootService;
	    		$scope.EachTaskpageNum = new Array();
	    		
	    		var _this = this;
	              this.$scope.instance = "activityStream_0EC66CE3_FFD7_1033_A6B4_1_Controller";
	              this.$scope.logger = this.$scope.$log.getInstance(this.$scope.instance, this.$scope.sharedService.getLogLevel());
	    	   	  this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
	    	   	  
	    		$scope.initUUID($scope.generateUUID());
	    		$scope.tlmService = tlmService;
	    		$scope.utilService = UtilService;
	    		$scope.pageNum = 1;
	    		$scope.taskCommentsAll = [];
	    		$scope.showCommentsMoreButton = false;
	    		$scope.showLoaderImage = true;
	    		
	    		//for activity stream types
	    		$scope.subType = 'all';
	    		$scope.subTypeName = ''; 
	    		$scope.subTypeDetails = '';
	    		
	    		$scope.peoplePickerService = PeoplePickerService;
	    		$scope.peoplePickerTemplateURL = "/bcgadgetscommon/gadgets/activityStream/views/peoplePickerPartials.html";
	    		$scope.PEOPLE_PICKER_SOURCE_CONSTANT = {
	    				  "ASSIGN_TO" 	: "ASSIGN_TO",
	    				  "ACCEPT_FOR"	: "ACCEPT_FOR",
	    				  "DELEGATE"	: "DELEGATE"
	    		  };
	    		  
	    		$scope.getPreferences();
              
              //this.$scope.restInvocation();
              
	    	  
              
              this.$scope.$on("localizeResourcesUpdated", function(event,object){
            	  	_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", "localizeResourcesUpdated"));
	    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
	    		});
	    		
	    		if(LocalizationService.dictionary){
	    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
	    		}
              
           } catch(exception){
                console.error("Gadget Exception in init block of activityStream_0EC66CE3_FFD7_1033_A6B4_1_Controller: "+exception);
           }
              
       },
       
       defineListeners:function(){
            this._super();
              
            this.eventBus.addEventListener(EventConstants.LOAD_ACTIVITYSTREAM,this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.COLLABORATION_TASK_CREATED,this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.UPDATE_ACTIVITYSTREAM,this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.WORKSTREAM_CANDYBAR_SELECTED,this._handleEvents.bind(this));

       },
       destroy : function(event) {
    	   	this.eventBus.removeEventListener(EventConstants.COLLABORATION_TASK_CREATED,this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.UPDATE_ACTIVITYSTREAM,this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.LOAD_ACTIVITYSTREAM,this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.WORKSTREAM_CANDYBAR_SELECTED,this._handleEvents.bind(this));
       },
       _handleEvents:function(eventType,payload,context){
    	    var _this = this;
	   		switch(eventType){
		   		case EventConstants.COLLABORATION_TASK_CREATED:
		   		case EventConstants.UPDATE_ACTIVITYSTREAM:
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.COLLABORATION_TASK_CREATED));
		   			if(_this.$scope.config.params.activityStreamType == "GLOBAL"){
		   				_this.$scope.activityStreamService.refreshActivityStreamByType(_this.$scope,_this.$scope.activityStreamService.globalPathParam);
		   			}else{
		   				_this.$scope.getTaskComments(_this.eventBus,_this.$scope);
		   			}
		   			break;
		   		case EventConstants.LOAD_ACTIVITYSTREAM:
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.LOAD_ACTIVITYSTREAM));
		   			break;
		   		case EventConstants.WORKSTREAM_CANDYBAR_SELECTED:
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.WORKSTREAM_CANDYBAR_SELECTED));
		   			switch(context){
		   			case CANDYBARTYPE_CONSTANTS.TASKTYPE:
		   				if(payload && payload.taskTypeID){
		   					_this.$scope.subType = WORKSTREAM_TYPE_CONSTANT.TASK_TYPE;
		   					_this.$scope.subTypeName = payload.taskTypeName;
		   					_this.$scope.subTypeDetails = payload.taskTypeID;
		   					_this.$scope.activityStreamService.refreshActivityStreamByType(_this.$scope,[WORKSTREAM_TYPE_CONSTANT.TASK_TYPE,_this.$scope.subTypeDetails,'1','10']);
		   				}
		   				break;
		   			case CANDYBARTYPE_CONSTANTS.PROCESSTYPE:
		   				if(payload && payload.processKey){
		   					var processInfo = encodeURIComponent(payload.processKey);
		   					_this.$scope.subType = WORKSTREAM_TYPE_CONSTANT.PROCESS_TYPE;
		   					_this.$scope.subTypeName = payload.processName;
		   					_this.$scope.subTypeDetails = processInfo;
		   					_this.$scope.activityStreamService.refreshActivityStreamByType(_this.$scope,[WORKSTREAM_TYPE_CONSTANT.PROCESS_TYPE,_this.$scope.subTypeDetails,'1','10']);
		   				}
		   				break;
		   			case CANDYBARTYPE_CONSTANTS.CASETYPE:
		   				if(payload && payload.caseTypeID){
		   					_this.$scope.subType = WORKSTREAM_TYPE_CONSTANT.CASE_TYPE;
		   					_this.$scope.subTypeName = payload.caseTypeName;
		   					_this.$scope.subTypeDetails = payload.caseTypeID;
		   					_this.$scope.activityStreamService.refreshActivityStreamByType(_this.$scope,[WORKSTREAM_TYPE_CONSTANT.CASE_TYPE,_this.$scope.subTypeDetails,'1','10']);
		   				}
		   				break;
		   			}
		   			break;
	   		}	
       },
       defineScope : function() {
       try{
		   		var _this = this;
		   		this.$scope.generateUUID = generateUUID;
		   		
		   		this.$scope.initUUID = function(uuid){
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initUUID()"));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",JSON.stringify(uuid)));
		   			_this.$scope.uuid = uuid;
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initUUID()"));
		   		}
		   		
		   		this.$scope.validateConfig = function(config){
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG));
					
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "activityStreamType").replace("{1}",config.params.activityStreamType));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",config.params.taskId));
		   			
		   			if((config.params.activityStreamType !=undefined && config.params.activityStreamType == 'GLOBAL')  || isEmptyValue(config.params.taskId)){
		   				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}",LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG).replace("{1}",JSON.stringify(false)));
		   				return false;
		   			}else{
		   				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}",LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG).replace("{1}",JSON.stringify(true)));
		   				return true;
		   			}
		   		};
		   		
		   		this.$scope.loadStreamByType= function(type){
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadStreamByType()"));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "type").replace("{1}",JSON.stringify(type)));
		   			
		   			if(type == "STANDALONE"){
		   				_this.$scope.config.params.activityStreamType = "STANDALONE";
		   				_this.$scope.config.params.taskId = "";
		   				_this.$scope.getActivityStreamForTask(_this.$scope.config.params.taskId, 1, 5);
		   			}else if (type ="GLOBAL"){
		   				_this.$scope.config.params.taskId = "";
		   				_this.$scope.config.params.activityStreamType = "GLOBAL";
		   				_this.$scope.getGlobalActivityStream();
		   			}
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","loadStreamByType()"));
		   		};
		   		
		   		this.$scope.getPreferences = function(){
		   			
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getPreferences()"));
		   			
		   			var userPreferenceInput = [];
		   			
		   			userPreferenceInput.push({"preferenceName" : "taskTypeDefaultId","preferenceType":"sbpmPreferences"});
		   			userPreferenceInput.push({"preferenceName" : "peoplePickerClassicView","preferenceType":"sbpmPreferences"});
		   			userPreferenceInput.push({"preferenceName" : "peoplePickerPageSize","preferenceType":"sbpmPreferences"});
		   			userPreferenceInput.push({"preferenceName" : PREFERENCE_CONSTANTS.CUURENT_USER_ID,"preferenceType" : "sbpmPreferences"});
		   			
		   			var data = {"userPreferenceInput" : userPreferenceInput};
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "data").replace("{1}",JSON.stringify(data)));
		   			
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url));
		   			
		   			_this.restClient.invoke(REST_URLS.GET_MULTIPLE_USER_PREFRENECES,function(response){
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
		   				if(response){
		   					_this.$scope.sharedService.setMultipleUserPreferences(response);
		   					if(!_this.$scope.userPreferences){
		   						_this.$scope.userPreferences = {};
		   					}
		   					_this.$scope.userPreferences.taskTypeDefaultId = response.taskTypeDefaultId[0];
		   					_this.$scope.userPreferences.peoplePickerClassicView = response.peoplePickerClassicView[0];
		   					_this.$scope.userPreferences.peoplePickerPageSize = response.peoplePickerPageSize[0];
		   					
		   					if(_this.$scope.validateConfig(_this.$scope.config)){
		   						_this.$scope.loadStreamByType("STANDALONE");
		   					}else{
		   						_this.$scope.loadStreamByType("GLOBAL");
		   					}
		   				}
		   				
		   			},function(response){
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
		   				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url,"source":_this.$scope.instance});
		   			},PARAM_CONSTANTS.EMPTY,data);

		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getPreferences()"));
		   		};
		
		   		
		   		this.$scope.getActivityStreamForTask  = function(taskId,pageNumber,pageSize) {
		   			
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getActivityStreamForTask()"));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNumber").replace("{1}",JSON.stringify(pageNumber)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}",JSON.stringify(pageSize)));
		   			
		   			
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_COMMENTS_GET.url));
		   			
		   			_this.restClient.invoke(REST_URLS.TASK_COMMENTS_GET, function(response, status, headers, config,scope,widgetConfig) {				
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_GET.url).replace("{1}", JSON.stringify(response)));
		   				
		   				var taskCommentsNew = response.taskComments;
		   				var taskCommentsExisting = _this.$scope.taskComments;
		
		   				if(taskCommentsNew==undefined){
		   					_this.$scope.showCommentsMoreButton = false;
		   					_this.$scope.taskDetailsCommentsEmpty = true;
		   					_this.$scope.showLoaderImage = false;
		   					return;
		   				}
		   				if(taskCommentsNew.length == _this.$scope.commentPageSize){
		   					_this.$scope.showCommentsMoreButton = true;
		   				} else {
		   					_this.$scope.showCommentsMoreButton = false;
		   				}				
		   				if(taskCommentsExisting ==undefined){
		   					_this.$scope.taskComments = taskCommentsNew;
		   				}else{
		   					for(var i=0;i<taskCommentsNew.length;i++){
		   						taskCommentsExisting.push(taskCommentsNew[i]);
		   					}
		   					_this.$scope.taskComments = taskCommentsExisting;
		   					
		   					
		   				}
		   				jQuery(".taskComments-loader-img").hide();
		   				
		   				var taskData = new Object();
		   				taskData.taskTypeName = _this.$scope.taskComments[0].taskTypeName;
		   				taskData.taskId = _this.$scope.taskComments[0].taskId;
		   				_this.$scope.taskData = taskData;
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskData").replace("{1}",JSON.stringify(taskData)));
		   			}, function(response,status,headers,config) {
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_GET.url).replace("{1}", JSON.stringify(response)));
		   				jQuery(".taskComments-loader-img").hide();
		   			},null, "", _this.$scope, _this.$scope.activityStreamService.getTaskIdRequestPathParams(taskId,pageNumber,pageSize));
		   			
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getActivityStreamForTask()"));
		   			
		   		};
		   		
		   		
		   		this.$scope.getGlobalActivityStream  = function(){
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getGlobalActivityStream()"));
		   			
		   			var pathparam= ["all","all",1,10];
		   			
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_COMMENTS_ALL_BYPAGE_GET.url));
		   			
		   			_this.$scope.headerPanelText = MessageConstants.ACTIVITYSTREAMALL_MESSAGE;
	   				_this.$scope.headerPanelTaskType = "All";
		   			_this.$scope.activityStreamService.refreshActivityStreamByType(_this.$scope,pathparam);
		   			/*_this.restClient.invoke(REST_URLS.TASK_COMMENTS_ALL_BYPAGE_GET, function(response, status, headers, config,scope,widgetConfig) {
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_ALL_BYPAGE_GET.url).replace("{1}", JSON.stringify(response)));
		   				_this.$scope.headerPanelText = MessageConstants.ACTIVITYSTREAMALL_MESSAGE;
		   				_this.$scope.headerPanelTaskType = "All";
		   				if(response.taskCommentsAll != undefined){
		   					var taskComments = response.taskCommentsAll;
		   					_this.$scope.taskCommentsAll = taskComments;
		   				}else{
		   					_this.$scope.taskCommentsAll=[];
		   				}
		   				
		   				// initialize the pageNum For each TaskID.
		   				_this.$scope.EachTaskpageNum=[];
		   				for(var i=0;i<_this.$scope.taskCommentsAll.length;i++){
		   					_this.$scope.EachTaskpageNum.push(1);
		   				}
		   				
		   				if(!response.taskCommentsAll || response.taskCommentsAll.length == 0){
		   					_this.$scope.showCommentsMoreButton = false;
		   					_this.$scope.ActStream_next = 0;
		   				} else if(response.taskCommentsAll.length < 10){
		   					_this.$scope.showCommentsMoreButton = false;
		   				} else {
		   					_this.$scope.ActStream_next = response.next;
		   					_this.$scope.showCommentsMoreButton = true;
		   				}
		   				
		   				_this.$scope.showLoaderImage = false;
		   				
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskCommentsAll").replace("{1}",JSON.stringify(_this.$scope.taskCommentsAll)));
		   			}, function(response) {
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_ALL_BYPAGE_GET.url).replace("{1}", JSON.stringify(response)));
		   				_this.$scope.showLoaderImage = false;
		   				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.TASK_COMMENTS_ALL_BYPAGE_GET.url,"source":_this.$scope.instance});
		   			},_this.$scope.activityStreamService.getGlobalRequestParams(1,_this.$scope.noOfContainerPerCall,_this.$scope.noOfCommentPerContainer),null,_this.$scope,pathparam);*/
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getGlobalActivityStream()"));
		   		};
		   		
		   				
		   		this.$scope.refreshActivityStream = function(){
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","refreshActivityStream()"));
		   			
		   			_this.$scope.ActStream_next = 0;
		   			_this.$scope.EachTaskpageNum = [];
		   			_this.$scope.panelSubHeaderText = MessageConstants.ACTIVITY_STREAM_DEFAULT_SUB_HEADER;
		   			_this.$scope.headerPanelTaskType = "All";
		   			_this.$scope.showLoaderImage = true;
		   			var parameters = new Array();
		   			var param1 = new Object();
		   			var param2 = new Object();
		   			var param3 = new Object();
		   			param1.name = "startIndex";	
		   			param1.value = 1;
		   			param2.name = "endIndex";
		   			param2.value = _this.$scope.noOfContainerPerCall;
		   			param3.name = "numOfCommentsPerTask";
		   			param3.value = _this.$scope.noOfCommentPerContainer;
		
		   			parameters.push(param1);
		   			parameters.push(param2);
		   			parameters.push(param3);
		   			
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "activityStreamType").replace("{1}",JSON.stringify(_this.$scope.config.params.activityStreamType)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "parameters").replace("{1}",JSON.stringify(parameters)));
		   			
		   			if(_this.$scope.config.params.activityStreamType == "STANDALONE"){
		   				_this.$scope.activityStreamService.refreshTaskTypeCommentsAll(_this.restClient, parameters,"",_this.$scope,_this.$scope.config.params.activityStreamType);
		   			}else{
		   				switch(_this.$scope.subType){
		   				case WORKSTREAM_TYPE_CONSTANT.TASK_TYPE:
		   					if(_this.$scope.subTypeDetails){
		   						_this.$scope.activityStreamService.refreshActivityStreamByType(_this.$scope,[WORKSTREAM_TYPE_CONSTANT.TASK_TYPE,_this.$scope.subTypeDetails,_this.$scope.pageNum,'10']);
		   					}
		   					break;
		   				case WORKSTREAM_TYPE_CONSTANT.PROCESS_TYPE:
		   					if(_this.$scope.subTypeDetails){
		   						_this.$scope.activityStreamService.refreshActivityStreamByType(_this.$scope,[WORKSTREAM_TYPE_CONSTANT.PROCESS_TYPE,_this.$scope.subTypeDetails,_this.$scope.pageNum,'10']);
		   					}
		   					break;
		   				case WORKSTREAM_TYPE_CONSTANT.CASE_TYPE:
		   					if(_this.$scope.subTypeDetails){
		   						_this.$scope.activityStreamService.refreshActivityStreamByType(_this.$scope,[WORKSTREAM_TYPE_CONSTANT.CASE_TYPE,_this.$scope.subTypeDetails,_this.$scope.pageNum,'10']);
		   					}
		   					break;
		   				default:
		   					_this.$scope.activityStreamService.refreshActivityStreamByType(_this.$scope,["all","all",_this.$scope.pageNum,"10"]);
		   				}
		   				
		   			}
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","refreshActivityStream()"));
		   		};
		   		
		   		this.$scope.getMoreContainer = function(){  
		   			_this.$scope.pageNum = _this.$scope.pageNum + 1;
		   			_this.$scope.logger.debug("Page Number: "+_this.$scope.pageNum);
		   			_this.$scope.showLoaderImage = true;
		   			_this.$scope.refreshActivityStream();
		   		}
		   		
		   		this.$scope.getUserProfilePicURL = function(userId) {
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getUserProfilePicURL()"));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "userId").replace("{1}",JSON.stringify(userId)));
		   			
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "restAuthenticated").replace("{1}",JSON.stringify(restAuthenticated)));
		   			if((typeof restAuthenticated != "undefined") && restAuthenticated){
		   				if (_this.$scope.profilePicMap && _this.$scope.profilePicMap != null && _this.$scope.profilePicMap.userId) {
		   					_this.$scope.profilePicMap[userId] = REST_URLS.PROFILE_PIC_GET.url + "/" + userId;
		   				} else {
		   					_this.$scope.profilePicMap = new Array();
		   					_this.$scope.profilePicMap[userId] = REST_URLS.PROFILE_PIC_GET.url + "/" + userId;
		   				};
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "profilePicMap["+ userId + "]").replace("{1}",JSON.stringify(_this.$scope.profilePicMap[userId])));
		   			}
		   		    else{
		   		        setTimeout(function(){
		   		        	_this.$scope.getUserProfilePicURL(userId);
		   		        },1000);
		   		    }
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getUserProfilePicURL()"));
		   		};
		   		
		   		
		   		this.$scope.getLogLevel=function(){
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getLogLevel()"));
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getLogLevel()").replace("{1}",JSON.stringify("INFO")));
		   			return "INFO";
		   		};
		   		
		   		
		   		this.$scope.sendMessage = function(message){
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","sendMessage()"));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "message").replace("{1}",JSON.stringify(message)));
		   			
		   			var text = jQuery.trim(jQuery("#stream_editor").val());
		   			
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "message").replace("{1}",JSON.stringify(message)));
		   			if(text == ""){
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "LOG").replace("{1}",JSON.stringify("No comment posted under activityStream.")));
		   				var alertMessage=MessageConstants.ENTERCOMMENT_MESSAGE;							
		   				_this.$scope.partialsLoaderService.launchAlertBox(alertMessage);
		   				return;
		   			}
		   			_this.$scope.taskComment.taskId=jQuery("#as-task-id").val().trim();
		   			_this.$scope.taskComment.text=text;	
		   			
		   			var taskid_entered = jQuery("#as-task-id").val().trim();
		   			
		   			// check if the TASKID is valid
		   			var reg = /^\d+$/;
		   			if(!reg.test(taskid_entered)){
		   				//var htmlEncodedMsgVal = Encoder.htmlEncode(taskid_entered);
		   				jQuery("#as-task-id").val("");
		   				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "LOG").replace("{1}",JSON.stringify("Entered task ID is invalid.")));
		   				var alertMessage=MessageConstants.INVALID_TASK_ID;						
		   				_this.$scope.partialsLoaderService.launchAlertBox(alertMessage);
		   				
		   				}
		   			else{
		   				jQuery("#as-task-id").val("");
		   				jQuery("#stream_editor").val("");
		   				_this.$scope.activityStreamService.postTaskComment(_this.$scope.taskComment, _this.restClient,_this.$scope.config,_this.$scope);
		   			}
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","sendMessage()"));
		   		};
		   		
		   		this.$scope.sendReply = function(taskComment,taskId){
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","sendReply()"));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskComment").replace("{1}",JSON.stringify(taskComment)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
		   			
		   			if(!taskComment.replyText || taskComment.replyText.trim() ==""){
		   				return;
		   			}
		   			taskComment.text = taskComment.replyText;
		   			taskComment.taskId = taskId;
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "activityStreamType").replace("{1}",JSON.stringify(_this.$scope.config.params.activityStreamType)));
		   			/*if(_this.$scope.config.params.activityStreamType == 'STANDALONE'){
		   				_this.$scope.config.params.activityStreamType = "STANDALONE";
		   				taskComment.taskId = taskId;
		   			}else{
		   				_this.$scope.config.params.activityStreamType = "GLOBAL";
		   			}*/
		   			_this.$scope.activityStreamService.postTaskComment(taskComment,_this.restClient,_this.$scope.config,_this.$scope);
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","sendReply()"));
		   		};
		   		
		   		this.$scope.getOlderPostsForGlobalActivityStream = function(taskId,index,response){
		   			var commentsNew=response.taskComments;
					if(!_this.$scope.utilService.isEmpty(commentsNew)){
						//To convert single object to Array
						if(commentsNew.length == undefined){
							commentsNew = [commentsNew];
						}
						//To convert single object to Array
						for(var i=0; i<commentsNew.length ;i++){
						    if(commentsNew[i].attachments != undefined && commentsNew[i].attachments[1] == undefined){
						    	commentsNew[i].attachments = [commentsNew[i].attachments];
						    }
					    }
						
						// set comments to current container
						if(_this.$scope.utilService.isEmpty(_this.$scope.taskCommentsAll[index].comments)){
							_this.$scope.taskCommentsAll[index].comments = [];
						}
						_this.$scope.taskCommentsAll[index].comments = _this.$scope.taskCommentsAll[index].comments.concat (commentsNew);
						// set pageNum to current container
						var currentContainerPageNum = Math.floor(commentsNew.length/_this.$scope.noOfCommentPerContainer);
						if((commentsNew.length/_this.$scope.noOfCommentPerContainer)%1 != 0){
							currentContainerPageNum = currentContainerPageNum+1;
						}
						_this.$scope.EachContainerpageNum[_this.$scope.commentsContainerIndex] = currentContainerPageNum;
					}
					 _this.$scope.showLoaderImage = false;
						
		   		};
		   		
		   		this.$scope.getOlderPosts = function(taskId, index, taskTypeId, taskAppName, taskTypeName){
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getOlderPosts()"));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "index").replace("{1}",JSON.stringify(index)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskAppName").replace("{1}",JSON.stringify(taskAppName)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeName").replace("{1}",JSON.stringify(taskTypeName)));
		   			

		   			var _taskId = taskId;
		   			var _index = index;
		   			
		   			var pageSize = _this.$scope.noOfCommentPerTask;
		   			//var pageNum= pageNum_each+1;
		   			_this.$scope.EachTaskpageNum[index] = _this.$scope.EachTaskpageNum[index] + 1;
		   			var pageNum = _this.$scope.EachTaskpageNum[index];
		   			_this.$scope.commentsContainerIndex = index;
		   			
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNum").replace("{1}",JSON.stringify(pageNum)));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}",JSON.stringify(pageSize)));
		   			
		   			var commentsURL = {};
		   			  commentsURL.url =  REST_URLS.TASK_COMMENTS_GET.url + "/" + taskId +"/"+ pageNum +"/"+pageSize;
		   			  commentsURL.method = REST_URLS.TASK_COMMENTS_GET.method;
		   			  commentsURL.isArray = REST_URLS.TASK_COMMENTS_GET.isArray;
		   			  commentsURL.headers = REST_URLS.TASK_COMMENTS_GET.headers;
		   			  commentsURL.serverType = REST_URLS.TASK_COMMENTS_GET.serverType;
		   			  
		   			  _this.$scope.showLoaderImage = true;
		   		
		   		
		   			  _this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", commentsURL.url));
		   			
		   				_this.restClient.invoke(commentsURL, function(response) {
		   					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", commentsURL.url).replace("{1}", JSON.stringify(response)));
		   					
		   					if(_this.$scope.config.params.activityStreamType == "GLOBAL"){
				   				_this.$scope.getOlderPostsForGlobalActivityStream(_taskId,_index,response);
				   				return;
				   			}
		   					
		   					//  new comment list
		   					var taskCommentsNew=response.taskComments;
		   					// Existing all List
		   					var taskComments = _this.$scope.taskCommentsAll;
		   					 // Existing task List for taskId
		   					var taskCommentsExisting=[];
		   					// get currentTaskComments for the taskId
		   					for(var i=0;i<taskComments.length;i++){
		   						if(taskComments[i].taskId == taskId){
		   							taskCommentsExisting = taskComments[i].taskComments;
		   							break;
		   						}
		   					}
		   					
		   					  var tComments = {};
		   					  tComments.taskId = taskId;
		   					  tComments.taskTypeId = taskTypeId;
		   					  tComments.taskAppName = taskAppName;
		   					  tComments.taskTypeName = taskTypeName;
		
		   					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskCommentsNew").replace("{1}",JSON.stringify(taskCommentsNew)));
		   					
		   					if(taskCommentsNew==undefined){
		   						//no new comments
		   						_this.$scope.showLoaderImage = false;
		   						return;
		   					}		
		   					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskCommentsExisting").replace("{1}",JSON.stringify(taskCommentsExisting)));
		   					if(taskCommentsExisting ==undefined){
		   						tComments.taskComments = taskCommentsNew;
		   						taskComments.push(tComments);
		   					}else{
		   						for(var i=0;i<taskCommentsNew.length;i++){
		   							taskCommentsExisting.push(taskCommentsNew[i]);
		   						}
		   						// first remove this entry from the total list and then update with the new one
		   						
		   						for(var i=0;i<taskComments.length;i++){
		   							if(taskComments[i].taskId == taskId){
		   								taskComments.splice(i,1);
		   								break;
		   							}
		   						}
		   						tComments.taskComments = taskCommentsExisting;
		   						taskComments.splice(i,0,tComments);
		   						
		   					}
		   					
		   					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskCommentsAll").replace("{1}",JSON.stringify(_this.$scope.taskCommentsAll)));
		   					
		   					_this.$scope.taskCommentsAll=taskComments;
		   					_this.$scope.showLoaderImage = false;
		   				}, function(response,status,headers,config) {
		   					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", commentsURL.url).replace("{1}", JSON.stringify(response)));
		   					_this.$scope.showLoaderImage = false;
		   					_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +commentsURL.url,"source":_this.$scope.instance});
		   				},null, "", _this.$scope, null);
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getOlderPosts()"));
		   		};
		   		
		   		this.$scope.getTaskComments = function(eventBus,$scope) {
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTaskComments()"));
		   			
		   			var scope = $scope;		
		   			scope.panelSubHeaderText = MessageConstants.ACTIVITY_STREAM_DEFAULT_SUB_HEADER;
		   			scope.headerPanelTaskType = "All";
		   			var parameters = new Array();
		   			var param1 = new Object();
		   			var param2 = new Object();
		   			var param3 = new Object();
		   			param1.name = "startIndex";
		   			param1.value = 1;
		   			param2.name = "endIndex";
		   			param2.value = scope.noOfTaskPerCall;
		   			param3.name = "numOfCommentsPerTask";
		   			param3.value = scope.noOfCommentPerTask;
		
		   			parameters.push(param1);
		   			parameters.push(param2);
		   			parameters.push(param3);
		   			
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "parameters").replace("{1}",JSON.stringify(parameters)));
		   			// first time load
		   			//
		   			scope.activityStreamService.refreshTaskCommentsAll(scope, _this.restClient, parameters);
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTaskComments()"));
		   		};
		   		
		   		
		   		this.$scope.launchAttachmentModal = function(taskId) {
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchAttachmentModal()"));
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
		   			
		   			_this.$scope.add_Attachment_to_taskId = taskId;
		   			_this.$scope.attachments=[{id: 'taskattachment1'}];
		   			
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "attachments").replace("{1}",JSON.stringify(_this.$scope.attachments)));
		   			
		   			jQuery('#activity_attachmentModal-' + _this.$scope.uuid).modal({
		   	            backdrop: false,
		   	            keyboard: true,
		   	            show: false
		   	        });
		   			jQuery('#activity_attachmentModal-' + _this.$scope.uuid).modal();
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchAttachmentModal()"));
		   		};
		   	
			   	this.$scope.closeAttachmentModal = function() {
			   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","closeAttachmentModal()"));
			   		jQuery("#activity_attachmentModal-" + _this.$scope.uuid).modal("hide");
			   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","closeAttachmentModal()"));
			     };
			     
			     /**
			      * Remove an attachment
			      */
			     this.$scope.removeAttachment = function(index){
			   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","removeAttachment()"));
			   		_this.$scope.attachments.splice(index, 1);
			   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","removeAttachment()"));
				  };
		     
			     this.$scope.onFileSelect = function($files,$index){
			    	 _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","onFileSelect()"));
			    	 _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "$files").replace("{1}",JSON.stringify($files)));
			    	 _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "$index").replace("{1}",JSON.stringify($index)));
			    	 
			   	    for (var i = 0; i < $files.length; i++) {
			   	    	var file = $files[i];
			   	    	_this.$scope.attachments[$index].file=file;
			   	      }
			    	_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "attachments").replace("{1}",JSON.stringify(_this.$scope.attachments)));
			   	    _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","onFileSelect()"));
			   	  };
		   	
			   	this.$scope.addNewAttachment = function() {
			   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","addNewAttachment()"));
			   		
			   		var attachmentLength = _this.$scope.attachments.length;
			   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "attachmentLength").replace("{1}",JSON.stringify(attachmentLength)));
			   		
			   			if( attachmentLength< parseInt(NUMERIC_CONSTANT.MAX_ATTACHMENT)){
			   				var newAttachmentId = _this.$scope.attachments.length+1;
			   				_this.$scope.attachments.push({'id':'taskattachment'+newAttachmentId});
			   			}
			   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "attachmentLength").replace("{1}",JSON.stringify(_this.$scope.attachments)));
			   			if(attachmentLength+1 >= parseInt(NUMERIC_CONSTANT.MAX_ATTACHMENT)){
			   				_this.$scope.hideMoreAttachment=true;
			   			}else{
			   				_this.$scope.hideMoreAttachment=false;
			   			}
			   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","addNewAttachment()"));
			   		};
		   		
			   	this.$scope.deleteNewAttachment = function($index) {
			   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","deleteNewAttachment()"));
			   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "$index").replace("{1}",JSON.stringify($index)));
			   			if($index==0){
			   				return;
			   			}
			   			_this.$scope.attachments.splice($index,1);
			   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "attachments").replace("{1}",JSON.stringify(_this.$scope.attachments)));
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","deleteNewAttachment()"));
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
			   			  if(_this.$scope.taskAttachmentsExisting==undefined){
			   					pageSize = 1;
			   				}else{
			   				   pageSize = _this.$scope.taskAttachmentsExisting.length+1;
			   				   _this.$scope.attachmentPageSize=pageSize;
			   				}
			   			  
			   			  _this.$scope.taskAttachmentsExisting=undefined;
			   				// not showing list of attachments in activity Stream now.
			   				//scope.getTaskAttachments(scope.add_Attachment_to_taskId,1,pageSize);
			   				
			   				//update the comment list in the activityStream.//snehil
			   			  
			   			if(_this.$scope.config.params.activityStreamType == "GLOBAL"){
			   				_this.$scope.activityStreamService.refreshActivityStreamByType(_this.$scope,_this.$scope.activityStreamService.globalPathParam);
			   			}else{
			   				_this.$scope.getTaskComments(_this.eventBus, _this.$scope);
			   			}
			
			   				
			   			  _this.$scope.showLoaderImage = false;	
			   			}, function(response,status,headers,config) {
			   				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", attachmentURL.url).replace("{1}", JSON.stringify(response)));
			   				_this.$scope.showLoaderImage = false;
			   				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + attachmentURL.url,"source":_this.$scope.instance});
			   			}, "", jsonData, _this.$scope, null);
			   		};
			   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","postAttachments()"));
			     };
		     
			     this.$scope.refreshTaskComments = function(taskId){
			    	 _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","refreshTaskComments()"));
			    	 _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
			   		
			   		var pageSize = _this.$scope.noOfCommentPerTask;
			   		var pageNum= 1;
			   		var commentsURL = {};
			   		  commentsURL.url =  REST_URLS.TASK_COMMENTS_GET.url + "/" + taskId +"/"+ pageNum +"/"+pageSize;
			   		  commentsURL.method = REST_URLS.TASK_COMMENTS_GET.method;
			   		  commentsURL.isArray = REST_URLS.TASK_COMMENTS_GET.isArray;
			   		  commentsURL.headers = REST_URLS.TASK_COMMENTS_GET.headers;
			   		commentsURL.serverType = REST_URLS.TASK_COMMENTS_GET.serverType;

			   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNum").replace("{1}",JSON.stringify(pageNum)));
			   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}",JSON.stringify(pageSize)));
			   		_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "commentsURL").replace("{1}",JSON.stringify(commentsURL)));
			   		
			   		  _this.$scope.showLoaderImage = true;
			   		  _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","refreshTaskComments()"));
			   	};
		   	
		   		
		   		this.$scope.addTaskAttachment = function() {
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","addTaskAttachment()"));
		   			
		   			var taskId = _this.$scope.add_Attachment_to_taskId;
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
		   			
		   			for(var i = 0; i < _this.$scope.attachments.length; i++){
		   				if(_this.$scope.attachments[i].file == undefined){
		   					var alertMessage=MessageConstants.EMPTY_ATTACHMENT;			
		   					_this.$scope.partialsLoaderService.launchAlertBox(alertMessage); 
		   					return;
		   					}
		   				}
		   			
		   			var isFilesValidPayload = _this.$scope.utilService.validateFileSize(_this.$scope.attachments);
		   			
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(isFilesValidPayload)));
		   			
		   			if(isFilesValidPayload.isFilesValid){
		   				for (var i = 0; i < _this.$scope.attachments.length; i++) {
		   					var file = _this.$scope.attachments[i].file;
		   					var name = _this.$scope.attachments[i].name;
		   		        
		   					if(name==undefined){
		   						name = file.name;
		   					}else{
		   						var ext = file.name.split(/[\s.]+/);
		   						name = name.concat(".").concat(ext[ext.length-1]);
		   					}
		   					
		   					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "file").replace("{1}",JSON.stringify(file)));
		   					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "name").replace("{1}",JSON.stringify(name)));
		   					_this.$scope.postAttachments(file,name,taskId); 
		   		        	
		   				}
		   			}
		   			else{
		   				_this.$scope.partialsLoaderService.launchAlertBox(isFilesValidPayload.message);
		   				return;
		   			}
		   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","addTaskAttachment()"));
		   		};
		
			   this.$scope.showHideActionsMenuWithPermissions=function(taskId,taskTypeId,source, uuid){
				   _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","showHideActionsMenuWithPermissions()"));
				   _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
				   _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
				   _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
				   
				   _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","showHideActionsMenuWithPermissions()"));
				   
				   _this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url));
				   
			   	_this.restClient.invoke(REST_URLS.USER_FUNCTIONAL_PRIVILEGES,
			   			function(response, status, headers,
			   					config, $scope) {
			   					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
			   					_this.$scope.permissionService.loadTaskTypePermissions(response);
			   					var payLoad={};
			   					payLoad.taskTypeId=taskTypeId;
			   					payLoad.taskId=taskId;
			   					payLoad.source=source;
			   					payLoad.uuid=uuid;
			   					
			   					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.TASK_TYPE_PERMISSION_LOADED_FOR_TASK_ACTION).replace("{1}",JSON.stringify(payLoad)));
			   					_this.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED_FOR_TASK_ACTION,payLoad);
			   			},
			   			function(response, status, headers,
			   					config, $scope) {
			   				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
			   				alert(response);
			   			}, "",{
			   				"ids" : taskTypeId
			   			}, _this.$scope);
			   };
			
			   this.$scope.assignTask = function(taskId){
				   _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","assignTask()"));
				   _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));

				   if(_this.$scope.userPreferences.peoplePickerClassicView == "true" || _this.$scope.userPreferences.peoplePickerClassicView == true){
					   _this.$scope.peoplePickerService.launchBCPeoplePicker(_this.$scope.peoplePickerTemplateURL,taskId,_this.$scope.PEOPLE_PICKER_SOURCE_CONSTANT.ASSIGN_TO,_this.$scope);
				   }else{
						_this.$scope.gadgetService.launchPeoplePicker(_this.$scope, taskId, _this.$scope.gadgetService.taskId, TLMSourceConstants.GLOBAL_ACTIVITY_STREAM);
				   }
			   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","assignTask()"));
			   };
		
			   this.$scope.acceptFor = function(taskId){
				   _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","acceptFor()"));
				   _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
				   
				   if(_this.$scope.userPreferences.peoplePickerClassicView == "true" || _this.$scope.userPreferences.peoplePickerClassicView == true){
						_this.$scope.peoplePickerService.launchBCPeoplePicker(_this.$scope.peoplePickerTemplateURL,taskId,_this.$scope.PEOPLE_PICKER_SOURCE_CONSTANT.ACCEPT_FOR,_this.$scope);
				   }else{
						_this.$scope.gadgetService.launchAcceptForPeoplePicker(_this.$scope, taskId, _this.$scope.gadgetService.acceptForApplyCallback, TLMSourceConstants.GLOBAL_ACTIVITY_STREAM);
				   }
				   _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","acceptFor()"));
			   };
			   
			   this.$scope.acceptTaskConfirmDialog = function(taskId){
				   _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","acceptTaskConfirmDialog()"));
				   _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
				   
				    var dialogMessage = MessageConstants.ACCEPT_TASK_ACTION.replace("{0}", taskId);
				    _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(dialogMessage)));
					_this.$scope.partialsLoaderService.launchConfirmDialog(dialogMessage,function(){
						_this.$scope.gadgetService.acceptTask(taskId);
					});
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","acceptTaskConfirmDialog()"));
				},
		
			   this.$scope.delegateTask = function(taskId){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","delegateTask()"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
					
					if(_this.$scope.userPreferences.peoplePickerClassicView == "true" || _this.$scope.userPreferences.peoplePickerClassicView == true){
						_this.$scope.peoplePickerService.launchBCPeoplePicker(_this.$scope.peoplePickerTemplateURL,taskId,_this.$scope.PEOPLE_PICKER_SOURCE_CONSTANT.DELEGATE,
								_this.$scope,PARAM_CONSTANTS.EMPTY,PARAM_CONSTANTS.EMPTY,PARAM_CONSTANTS.EMPTY,{"multiselect":'false'});
					}else{
			   			_this.$scope.gadgetService.launchBasicDelegatePeoplePicker(_this.$scope, taskId, _this.$scope.gadgetService.basicDelegateApplyCallback, TLMSourceConstants.GLOBAL_ACTIVITY_STREAM);
					}
			   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","delegateTask()"));
			   };
		
			   this.$scope.createNewCollaboration = function(taskId){
				   _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","createNewCollaboration()"));
				   _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
			   		_this.$scope.gadgetService.createNewCollaborationTask(taskId.toString(),"TLM_TASKTYPE");		
			   		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","createNewCollaboration()"));
			   };
		
			   this.$scope.launchCreateGroupTask = function(payload){
				   _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchCreateGroupTask()"));
				   _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "payload").replace("{1}",JSON.stringify(payload)));
				   	var uuid = jQuery(this).attr('uuid');
				   	_this.$scope.gadgetService.launchCreateGroupTaskModal(payload,false,uuid);		
				   	_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchCreateGroupTask()"));
			   };
		
			   this.$scope.getMoreTask = function(){
				   _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getMoreTask()"));
				   
				   	var startIndexI = (_this.$scope.pageNum*_this.$scope.noOfContainerPerCall) + 1;
				   	//scope.pageNum = scope.pageNum + 1;
				   	_this.$scope.pageNum = _this.$scope.pageNum + 1;
				   	var endIndex = _this.$scope.pageNum * _this.$scope.noOfContainerPerCall;
				   	_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "startIndexI").replace("{1}",JSON.stringify(startIndexI)));
				   	_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "endIndex").replace("{1}",JSON.stringify(endIndex)));
				   	
				   	var parameters = new Array();
				   	var param1 = new Object();
				   	var param2 = new Object();
				   	var param3 = new Object();
				   	param1.name = "startIndex";
				   	param1.value = startIndexI;
				   	param2.name = "endIndex";
				   	param2.value = endIndex;
				   	param3.name = "numOfCommentsPerTask";
				   	param3.value = _this.$scope.noOfCommentPerContainer;
				       
				   	parameters.push(param1);
				   	parameters.push(param2);
				   	parameters.push(param3);
				   	
				   	_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "parameters").replace("{1}",JSON.stringify(parameters)));
				   	
				   	var pathparam= null;
				   	_this.$scope.showLoaderImage = true;
				   	_this.$scope.activityStreamService.getTaskCommentsAll(_this.restClient,parameters,_this.$scope);
				   	_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getMoreTask()"));
			   };
       } catch(exception){
          console.error("Gadget Exception in defineScope block of activityStream_0EC66CE3_FFD7_1033_A6B4_1_Controller: "+exception);
       }  
   },
});
/*
* Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
*/
activityStream_0EC66CE3_FFD7_1033_A6B4_1_Controller.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','config','PermissionService','BC-ActivityStreamService','GadgetService', 'RootService', 'TLMService', 'UtilService', 'LocalizationService','SharedService','PeoplePickerService','PartialsLoaderService','ListManagementService'];


