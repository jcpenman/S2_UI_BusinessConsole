// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
* taskComments
* 
* This function provides an AngularJS Controller for the gadget. It should contain the business logic to control the flow of the data in the gadget. 
* Refer to https://docs.angularjs.org/guide/controller
*/
     var taskComments_4C99F023_0098_1034_ABFD_1_Controller = BaseController.extend({
       /** Constructor function to handle the initialization of the controller. 
       */
       init : function($scope, restClient,eventBus,$log,config,PermissionService, RootService ,GadgetService,LocalizationService, SharedService,PartialsLoaderService) {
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
	      		  $scope.restClient = restClient;
	      		  $scope.gadgetService = GadgetService;
	      		  $scope.permissionService = PermissionService;
	      		  $scope.rootService = RootService;
	      		  $scope.sharedService = SharedService;
	      		  $scope.partialsLoaderService = PartialsLoaderService;

	      		  $scope.$log = $log;
	      		  this.$scope.instance = "taskComments_4C99F023_0098_1034_ABFD_1_Controller";
	      		  $scope.logger = $scope.$log.getInstance(this.$scope.instance, $scope.sharedService.getLogLevel());
	      		  $scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
	      		
	      		
	      		  $scope.initOrResetScope();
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
	    		
            }catch(exception){
                 console.error("Gadget Exception in init block of taskComments_4C99F023_0098_1034_ABFD_1_Controller: "+exception);
            }
              
       },
       
       defineListeners:function(){
              this._super();
              this.eventBus.addEventListener(EventConstants.TASK_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
      		  this.eventBus.addEventListener(EventConstants.TASK_COMMENTS_PREFERENCE_LOADED,this._handleEvents.bind(this));
       },
       
       destroy : function(event) {
    	   	  this.eventBus.removeEventListener(EventConstants.TASK_COMMENTS_PREFERENCE_LOADED,this._handleEvents.bind(this));
   			  this.eventBus.removeEventListener(EventConstants.TASK_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
       },
       
       _handleEvents:function(eventType,payload,context){
	    	    var _this = this;
		   		switch(eventType){
		   		case EventConstants.TASK_DETAILS_DASHBOARD_LOADED:
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.TASK_DETAILS_DASHBOARD_LOADED));
		   			_this.$scope.config.params.taskId = payload.instanceId;
		   			_this.$scope.initOrResetScope();
		   			_this.$scope.getPreferences();
		   			break;
		   		case EventConstants.TASK_COMMENTS_PREFERENCE_LOADED:
		   			_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.TASK_COMMENTS_PREFERENCE_LOADED));
		   			_this.$scope.getTaskComments(_this.$scope.config.params.taskId,_this.$scope.commentPageNumber,_this.$scope.commentPageSize,0); // last argument is for ECP
		   			break;
		   			
		   		}
       },
       
       defineScope : function() {
	       try{
		   		var _this = this;
				
				this.$scope.validateConfig = function(config){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "config.params.taskId").replace("{1}",config.params.taskId));
					if(isEmptyValue(config.params.taskId)){
						_this.$scope.isGadgetLoadingError = true;
						return false;
					}else{
						_this.$scope.isGadgetLoadingError = false;
						return true;
					}
				};
				
				this.$scope.initOrResetScope = function(){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "initOrResetScope"));
					_this.$scope.taskComment = {};
					_this.$scope.taskComment.text = "";
								
					_this.$scope.commentPageNumber=1;
					_this.$scope.commentPageSize=10;
					_this.$scope.next=0;
					
					_this.$scope.taskComments = undefined;
					
					_this.$scope.showLoaderForTaskComments = false;
				};
				
				this.$scope.getTaskComments = function(taskId,pageNumber,pageSize,next,loadMore) {
					  _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTaskComments"));
					  _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",taskId));
					  _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNumber").replace("{1}",pageNumber));
					  _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}",pageSize));
					  _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "next").replace("{1}",next));
					  _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "loadMore").replace("{1}",loadMore));
					  _this.$scope.commentPageNumber=pageNumber;
					  _this.$scope.next=next;
					  var isLoadMore = loadMore;
					  
					  var pathParams = [];
					  
					  if (_this.$scope.userPreferences	&& (_this.$scope.userPreferences.commentsSource == "ECP" )) {
						  pathParams.push(taskId);
						  pathParams.push(next);
						  pathParams.push(pageSize);
						}else{
							pathParams.push(taskId);
							pathParams.push(pageNumber);
							pathParams.push(pageSize);
						}
					  
					  _this.$scope.showLoaderForTaskComments = true;
					  _this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_COMMENTS_GET.url));
					  _this.restClient.invoke(REST_URLS.TASK_COMMENTS_GET, function(response) {	
						  	_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_GET.url).replace("{1}", JSON.stringify(response)));
							var taskCommentsNew=response.taskComments;
							var taskCommentsExisting = _this.$scope.taskComments;
							
							if(taskCommentsNew==undefined){
								_this.$scope.showCommentsMoreButton = false;
								_this.$scope.taskDetailsCommentsEmpty = true;
								
								if(isLoadMore ==true){
									if(taskCommentsExisting !=undefined){
										_this.$scope.taskDetailsCommentsEmpty = false;
									}
								}else{
									_this.$scope.taskComments = {};
								}
								_this.$scope.showLoaderForTaskComments = false;
								return;
							}
							
							if(taskCommentsNew.length == 0)
								_this.$scope.taskDetailsCommentsEmpty = true;
							else
								_this.$scope.taskDetailsCommentsEmpty = false;
							
							if(taskCommentsNew.length == _this.$scope.commentPageSize){
								_this.$scope.showCommentsMoreButton = true;
							} else {
								_this.$scope.showCommentsMoreButton = false;
							}
							
							if(isLoadMore == true){
								if(taskCommentsExisting ==undefined){
									_this.$scope.taskComments = taskCommentsNew;
								}else{
									for(var i=0;i<taskCommentsNew.length;i++){
										taskCommentsExisting.push(taskCommentsNew[i]);
									}
									_this.$scope.taskComments = taskCommentsExisting;
								}
							}else{
								_this.$scope.taskComments = taskCommentsNew;
							}
							
							// For ECP Only
							if (_this.$scope.userPreferences	&& (_this.$scope.userPreferences.commentsSource == "ECP" )) {
								if(response.next == 0){
									_this.$scope.showCommentsMoreButton = false;
									_this.$scope.next = 0;
								}else{
									_this.$scope.next = response.next;
								}
							}
							_this.$scope.showLoaderForTaskComments = false;
							_this.$scope.isGadgetLoadingError = false;
						}, function() {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_GET.url).replace("{1}", JSON.stringify(" ")));
							_this.$scope.showLoaderForTaskComments = false;
							_this.eventBus.fireEvent("Unable to invoke REST to " + REST_URLS.TASK_COMMENTS_GET.url);
							_this.$scope.isGadgetLoadingError = true;
						},PARAM_CONSTANTS.EMPTY, PARAM_CONSTANTS.EMPTY, _this.$scope, pathParams);
				};
				
				this.$scope.postComment=function(){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "postComment"));
					if(!_this.$scope.validateConfig(_this.$scope.config)){
						return;
					}
					var text = _this.$scope.taskComment.text;
					if(text == ""){
						var alertMessage=MessageConstants.ENTERCOMMENT_MESSAGE;				
						_this.$scope.partialsLoaderService.launchAlertBox(alertMessage);
						return;
					}
					_this.$scope.taskComment={};
					_this.$scope.taskComment.taskId=_this.$scope.config.params.taskId;
					_this.$scope.taskComment.text=text;
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_COMMENTS_POST.url));
					_this.restClient.invoke(REST_URLS.TASK_COMMENTS_POST,function(response,status, headers, config,scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_POST.url).replace("{1}", JSON.stringify(response)));
						var pageSize;
						if(_this.$scope.taskComments==undefined || _this.$scope.taskComments.length == undefined || _this.$scope.taskComments.length <1){
							pageSize = 1;
						}else{
						   pageSize = _this.$scope.taskComments.length+1;
						}
						_this.$scope.taskComments=undefined; // clearing the binding variable
						_this.$scope.taskComment.text ="";
						_this.$scope.getTaskComments(_this.$scope.config.params.taskId,1,pageSize,0);
					}, function(response) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_POST.url).replace("{1}", JSON.stringify(response)));
						if(!_this.$scope.$$phase) {
						 	_this.$scope.$digest();
						}
						_this.$scope.partialsLoaderService.launchAlertBox(response);
					},PARAM_CONSTANTS.EMPTY,JSON.stringify(_this.$scope.taskComment),_this.$scope);
				};
				 
				this.$scope.goToReply = function(uuid){
					  _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "goToReply"));
					  _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",uuid));
					jQuery("#stream_editor_task_details-" +uuid).focus();
				};
				
				this.$scope.deleteComment = function(taskComment, $parentIndex, $index){
					  _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "deleteComment"));
					  _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskComment").replace("{1}",JSON.stringify(taskComment)));
					  
					var taskId = _this.$scope.config.params.taskId;
					_this.$scope.taskComment = taskComment;
					_this.$scope.taskComment.ID = taskComment.ID;
					_this.$scope.taskComment.taskId=taskId;
					
					var dialogMessage = MessageConstants.DELETE_COMMENT_MSG;
					
					_this.$scope.partialsLoaderService.launchConfirmDialog(dialogMessage, function() {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_COMMENTS_DELETE.url));
					    _this.restClient.invoke(REST_URLS.TASK_COMMENTS_DELETE,function(response, status, headers, config, scope, taskId) {
					    		_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_DELETE.url).replace("{1}", JSON.stringify(response)));
					            _this.$scope.taskComments.splice($index, 1);
					            _this.$scope.taskComment.text = "";
					     },function(response) {
					    	 _this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_COMMENTS_DELETE.url).replace("{1}", JSON.stringify(response)));
					            if(!_this.$scope.$$phase) {
								 	_this.$scope.$digest();
								}
					            _this.$scope.partialsLoaderService.launchAlertBox(response);
					        },PARAM_CONSTANTS.EMPTY,JSON.stringify(_this.$scope.taskComment),_this.$scope);
					    
					    //jQuery("#attachmentDialogModal").modal("hide");
					    if (_this.$scope.taskComments.length - 1 == _this.$scope.commentPageSize) {
					        _this.$scope.showCommentsMoreButton = true;
					    } else {
					        _this.$scope.showCommentsMoreButton = false;
					    }
					});
				};
				
				this.$scope.getPreferences = function(){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getPreferences"));
					var userPreferenceInput = [];
					
					userPreferenceInput.push({"preferenceName" : "commentsSource","preferenceType" : "sbpmPreferences"});
					
					var data = {"userPreferenceInput" : userPreferenceInput};
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url));
					_this.restClient.invoke(REST_URLS.GET_MULTIPLE_USER_PREFRENECES,function(response){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
						if(response){
							if(!_this.$scope.userPreferences){
								_this.$scope.userPreferences = {};
							}
							_this.$scope.userPreferences.commentsSource = response.commentsSource[0];
							_this.eventBus.fireEvent(EventConstants.TASK_COMMENTS_PREFERENCE_LOADED);
						}
					},function(response){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.GET_USER_PREFERENCES.url,"source":_this.$scope.instance});
					},PARAM_CONSTANTS.EMPTY,data,PARAM_CONSTANTS.EMPTY);
				};
			
	       }catch(exception){
	          console.error("Gadget Exception in defineScope block of taskComments_4C99F023_0098_1034_ABFD_1_Controller: "+exception);
	       }  
       },
});
/*
* Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
*/
taskComments_4C99F023_0098_1034_ABFD_1_Controller.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','config','PermissionService','RootService','GadgetService','LocalizationService', 'SharedService','PartialsLoaderService'];

