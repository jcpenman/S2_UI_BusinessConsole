// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
* taskAudit
* 
* This function provides an AngularJS Controller for the gadget. It should contain the business logic to control the flow of the data in the gadget. 
* Refer to https://docs.angularjs.org/guide/controller
*/
     var taskAudit_4C99F024_0098_1034_A98F_1_Controller = BaseController.extend({
       
       /** Constructor function to handle the initialization of the controller. 
       */
       init : function($scope, restClient,eventBus,$log,config,GadgetService,LocalizationService,SharedService) {
	       try{
	              /*
	              * Initialize the BaseController with the $scope, eventBus and restClient object 
	              */
	            this._super($scope,eventBus,restClient);
	            this.$scope.restClient = restClient;
	            this.$scope.eventBus = eventBus;
	              
	          	$scope.gadgetService = GadgetService;
	    		
	    		//Initialize config params
	    		if(!config.params)
	    			config.params = {};
	    		//angular.extend(config.params,$routeParams);
	    		$scope.config=config;
	    		
	    		$scope.sharedService = SharedService;
	    		$scope.$log = $log;
	    		$scope.isGadgetLoadingError = false;
	    		this.$scope.instance = "taskAudit_4C99F024_0098_1034_A98F_1_Controller";
	    		$scope.logger = $scope.$log.getInstance(this.$scope.instance, $scope.sharedService.getLogLevel());
	    		$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
	    		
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
	              
              }
              catch(exception){
                  console.error("Gadget Exception in init block of taskAudit_4C99F024_0098_1034_A98F_1_Controller: "+exception);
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
	   			_this.$scope.config.params.taskId = payload.instanceId;
	   			if(_this.$scope.validateConfig(_this.$scope.config)){
	   				_this.$scope.getTaskAuditEntries(_this.$scope.auditPageNumber,_this.$scope.auditPageSize,true,'Header');
	   				_this.$scope.getTaskDetailsData();
	   			}
	   			break;
	   				
	   		}
       },
       
       defineScope : function() {
	       try{
		   		var _this = this;
				
				this.$scope.generateUUID = generateUUID; //get reference to function that is present in WidgetUtils.js
				
				this.$scope.validateConfig = function(config){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "config.params.taskId").replace("{1}",config.params.taskId));
					
					_this.$scope.isAuditPanelExpand=true;
					_this.$scope.auditPageNumber=PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER;
					_this.$scope.auditPageSize=PAGE_CONSTANTS.DEFAULT_PAGE_SIZE;
					
					if(isEmptyValue(config.params.taskId)){
						_this.$scope.isGadgetLoadingError = true;
						return false;
					}else{
						_this.$scope.isGadgetLoadingError = false;
						return true;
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
							_this.$scope.taskDetails.priorityName =  _this.$scope.gadgetService.getPriorityName(_this.$scope.taskDetails.priority);
							_this.$scope.taskDetails.priorityColor = _this.$scope.gadgetService.getPriorityColor(_this.$scope.taskDetails.priorityName);
							_this.$scope.taskDetails.expiryDate = _this.$scope.taskDetails.expireDate;
						
						jQuery(".loader-img").hide();
					}, function(error) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_DETAILS.url).replace("{1}", JSON.stringify(error)));
						jQuery(".loader-img").hide();
						_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":error,"source":_this.$scope.instance});
					}, JS.NULL, JS.NULL, JS.NULL, _this.$scope.config.params.taskId);	
				};
				
				this.$scope.getTaskAuditEntries=function(pageNumber,pageSize,expanded,source) {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTaskAuditEntries"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNumber").replace("{1}", pageNumber));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}", pageSize));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "expanded").replace("{1}", expanded));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}", source));
					
					if(source==='showMore' || expanded){
					  jQuery(".loader-img").show();
					  
					  if(!isEmptyValue(_this.$scope.config.params.taskId)){
						  _this.$scope.auditPageNumber=pageNumber;
						  var auditURL = angular.copy(REST_URLS.TASK_AUDIT_DATA);
						  auditURL.url =  REST_URLS.TASK_AUDIT_DATA.url + "/" + _this.$scope.config.params.taskId+"/"+pageNumber+"/"+pageSize;
						  
						  _this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", auditURL.url));
						  _this.restClient.invoke(auditURL, function(response) {				
							  _this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", auditURL.url).replace("{1}", JSON.stringify(response)));
								var taskAuditEntries=response.taskAuditEntries;
			
								if(taskAuditEntries==JS.EMPTY){
									jQuery("#taskAuditMoreButton").hide();
									jQuery(".loader-img").hide();
									return;
								}
								_this.$scope.showMoreAvailable = (response.moreAvailable === "true");
								if(_this.$scope.taskAuditEntries ==JS.EMPTY || source!=='showMore'){
									_this.$scope.taskAuditEntries = taskAuditEntries;
								}else{
									for(var i=0;i<taskAuditEntries.length;i++){
										_this.$scope.taskAuditEntries.push(taskAuditEntries[i]);
									}
								}
								jQuery(".loader-img").hide();
							}, function() {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", auditURL.url).replace("{1}", JSON.stringify(" ")));
								jQuery(".loader-img").hide();
							}, "", "", _this.$scope, JS.NULL);
					  }
					}
				};
				
					
				this.$scope.getTaskAuditDifference=function($index){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTaskAuditDifference"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "$index").replace("{1}", $index));
					
					var selectedAuditDiff = _this.$scope.taskAuditEntries[$index].difference;
					
					if(typeof selectedAuditDiff==JS.EMPTY_STRING){
						return;
					}
					
					if( Object.prototype.toString.call( selectedAuditDiff ) != '[object Array]' ) {
						selectedAuditDiff = new Array();
						selectedAuditDiff.push(_this.$scope.taskAuditEntries[$index].difference);
					}
					_this.$scope.selectedAuditDiff = selectedAuditDiff;
					
					jQuery('#auditdifferencemodal').modal({
			            backdrop: false,
			            keyboard: true,
			            show: false
			        });
						
					jQuery('#auditdifferencemodal').modal();

					
					jQuery("#taskaudittab-close").click(function(){
						jQuery('#auditdifferencemodal').modal('hide');
					});
					//timer(launchModal,5);
				};
					
				this.$scope.closeTaskUpdate = function() {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "closeTaskUpdate"));
					jQuery("#auditdifferencemodal").modal("hide");
				};
			
	       }catch(exception){
	            console.error("Gadget Exception in defineScope block of taskAudit_4C99F024_0098_1034_A98F_1_Controller: "+exception);
	       }  
       },
});
/*
* Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
*/
taskAudit_4C99F024_0098_1034_A98F_1_Controller.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','config','GadgetService','LocalizationService','SharedService'];

