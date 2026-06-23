// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
* taskBusinessData
* 
* This function provides an AngularJS Controller for the gadget. It should contain the business logic to control the flow of the data in the gadget. 
* Refer to https://docs.angularjs.org/guide/controller
*/
     var taskBusinessData_4C99F021_0098_1034_9061_1_Controller = BaseController.extend({
       
	    URLS:{ 	   
			   TASK_DETAILS_OFFLINE_GET:{url:'/rest/bc/taskDetails', method:'GET', isArray:false, serverType:SERVER_TYPES.TE,
				       caching : {name:'OfflineTaskDetails',
	  				              key: {requestKeyParamName:'cacheKey'},
								  strategy:'CacheOnly'
	  			  			     }
   				}
       },
	   
       /** Constructor function to handle the initialization of the controller. 
       */
       init : function($scope, restClient,eventBus,$log,config,LocalizationService,routeParams,SharedService,UtilService) {
		   try{
		          /*
		          * Initialize the BaseController with the $scope, eventBus and restClient object 
		          */
		          this._super($scope,eventBus,restClient);
		          this.$scope.restClient = restClient;
		          this.$scope.eventBus = eventBus;
				  this.$scope.URLS = this.URLS;
		          this.$scope.routeParams = routeParams;
			  	  if(!config.params)
					 config.params = {};
				  $scope.config=config;
				  
				  	this.$scope.enableOpenCAFPortlet = true;
				  	this.$scope.sharedService = SharedService;
				  	this.$scope.utilService = UtilService;
				  	this.$scope.$log = $log;
				  	this.$scope.isGadgetLoadingError = false;
		      		this.$scope.instance = "taskBusinessData_4C99F021_0098_1034_9061_1_Controller";
		      		this.$scope.logger = this.$scope.$log.getInstance(this.$scope.instance, this.$scope.sharedService.getLogLevel());
		      		this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
		      		
		      	// support for both taskID & taskId config params.
		      		if(this.$scope.config && this.$scope.config.params){
		      			if(this.$scope.utilService.isEmpty(this.$scope.config.params.taskID) && !this.$scope.utilService.isEmpty(this.$scope.config.params.taskId)){
		      				this.$scope.config.params.taskID = angular.copy(this.$scope.config.params.taskId);
		      			}else if(this.$scope.utilService.isEmpty(this.$scope.config.params.taskId) && !this.$scope.utilService.isEmpty(this.$scope.config.params.taskID)){
		      				this.$scope.config.params.taskId = angular.copy(this.$scope.config.params.taskID);
		      			}
		      		}
					
		      		//fix for SBP-2724
		      		this.$scope.config.getValidatedUrl = function(url){
		      			if(!$scope.utilService.isEmpty(url)){
		      				if(!url.startsWith("/")){
		      					url = "/" + url;
		      				}
		      				return url;
		      			}
		      		};
		      		
				  if($scope.validateConfig(config)){
					  if(!this.$scope.validateGadgetURL()){
						  $scope.getTaskDetailsData(); // businessDataGadgetURL is not available, fetch from task details. 
					  }
				  }else if(!$scope.validateConfig(config) && $scope.config.params.taskID !=""){
					  $scope.getTaskDetailsData(true);
				  }else if(routeParams.taskID && !isEmpty(routeParams.taskID)){
					  	//if route params present
						//point config with routeparams
						  this.$scope.config.params.taskID = routeParams.taskID;
						  if(routeParams.taskTypeName && routeParams.taskAppName){
							  this.$scope.config.params.taskTypeName = routeParams.taskTypeName;
							  this.$scope.config.params.taskAppName = routeParams.taskAppName;  
							  if(!this.$scope.validateGadgetURL()){ 
								  $scope.getTaskDetailsData(true); //businessDataGadgetURL is not available, fetch from task details.  
							  }
						  } else {
							  $scope.getTaskDetailsData(true);
						  }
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
		
		    		this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
		          
           }catch(exception){
                 console.error("Gadget Exception in init block of taskBusinessData_4C99F021_0098_1034_9061_1_Controller: "+exception);
           }
              
       },
       
       defineListeners:function(){
            this._super();
            this.eventBus.addEventListener(EventConstants.TASK_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
       },
       
       destroy : function(event) {
    	   this.eventBus.removeEventListener(EventConstants.TASK_DETAILS_DASHBOARD_LOADED,this._handleEvents.bind(this));
       },
       
       _handleEvents:function(eventType,payload,context){
	    	var _this = this;
	   		switch(eventType){
	   			case EventConstants.TASK_DETAILS_DASHBOARD_LOADED:
	   				_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.TASK_DETAILS_DASHBOARD_LOADED));
	   				_this.$scope.config.params.taskID = payload.instanceId;
	   				if(!_this.$scope.validateConfig(_this.$scope.config) && _this.$scope.config.params.taskID !=""){
	   					_this.$scope.getTaskDetailsData(true);
	   				}else if( _this.$scope.config.params.taskID != _this.$scope.currentTaskId){
	   					_this.$scope.getTaskDetailsData(true);
	   				}  
	   				break;
	   		}
       },
       
       defineScope : function() {
		       try{
			   		var _this = this;
					
					this.$scope.validateConfig = function(config){
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "config.params.taskID").replace("{1}",config.params.taskID));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "config.params.taskTypeName").replace("{1}",config.params.taskTypeName));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "config.params.taskAppName").replace("{1}",config.params.taskAppName));
						
						if(_this.$scope.utilService.isEmpty(config.params.taskID) || _this.$scope.utilService.isEmpty(config.params.taskTypeName) ||
								_this.$scope.utilService.isEmpty(config.params.taskAppName) || _this.$scope.utilService.isEmpty(config.params.taskTypeId)){
							_this.$scope.isGadgetLoadingError = true;
							return false;
						}else{
							_this.$scope.isGadgetLoadingError = false;
							return true;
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
					
					this.$scope.getTaskDetailsData = function(fireBusinessDataLoadEvent) {
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTaskDetailsData"));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "fireBusinessDataLoadEvent").replace("{1}",fireBusinessDataLoadEvent));
						
						var parameter = [{"name" :"cacheKey","value":_this.$scope.config.params.taskID}];
						
						_this.$scope.currentTaskId = _this.$scope.config.params.taskID;
						var isFireBusinessDataLoadEvent = fireBusinessDataLoadEvent;
						
						//if gadget is requested to run "Offline" mode, then use the URL with caching configured.
						var _TASK_DETAILS_REST = {};
						if (_this.$scope.config.params.offline) {
							 _TASK_DETAILS_REST = _this.$scope.URLS.TASK_DETAILS_OFFLINE_GET;
						}else {
							 _TASK_DETAILS_REST = REST_URLS.TASK_DETAILS;
						}
						
						_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", _TASK_DETAILS_REST.url));
						_this.restClient.invoke(_TASK_DETAILS_REST, function(response) {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", _TASK_DETAILS_REST.url).replace("{1}", JSON.stringify(response)));
							_this.$scope.taskDetails = response;
							_this.$scope.config.params.taskTypeName = response.taskType.taskTypeName;
							_this.$scope.config.params.taskAppName = response.taskType.taskAppName;
							_this.$scope.config.params.taskID = response.id;
							_this.$scope.config.params.taskTypeId = response.taskTypeId;
							
							if(response.taskDetailGadgetURI){
								_this.$scope.config.params.businessDataGadgetURL = response.taskDetailGadgetURI;
							}
							_this.$scope.validateGadgetURL(); // Still businessDataGadgetURL is empty then fall back to default open CAF portlet.
							if(isFireBusinessDataLoadEvent == true){
								_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.LOAD_BUSINESS_DATA_PORTLET));
								var payload = {"taskAppName":response.taskType.taskAppName,"taskTypeName":response.taskType.taskTypeName,"taskID":response.id};
								_this.$scope.eventBus.fireEvent(EventConstants.LOAD_BUSINESS_DATA_PORTLET,payload);
							}
							jQuery(".loader-img").hide();
							_this.$scope.isGadgetLoadingError = false;
						}, function(error) {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", _TASK_DETAILS_REST.url).replace("{1}", JSON.stringify(error)));
							jQuery(".loader-img").hide();
							_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR,error);
							_this.$scope.isGadgetLoadingError = true;
						}, JS.NULL, JS.NULL, JS.NULL, _this.$scope.config.params.taskID);	
					};
				
		           
		       }catch(exception){
		           console.error("Gadget Exception in defineScope block of taskBusinessData_4C99F021_0098_1034_9061_1_Controller: "+exception);
		       }  
       },
});
/*
* Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
*/
taskBusinessData_4C99F021_0098_1034_9061_1_Controller.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','config','LocalizationService','$routeParams','SharedService','UtilService'];

