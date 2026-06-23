// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
* taskInbox
* 
* This function provides an AngularJS Controller for the gadget. It should contain the business logic to control the flow of the data in the gadget. 
* Refer to https://docs.angularjs.org/guide/controller
*/
     var taskInbox_4C99F027_0098_1034_BE81_1_Controller = BaseController.extend({
       
       /** Constructor function to handle the initialization of the controller. 
       */
       init : function($scope, restClient,eventBus,$log,config,permissionService,lmService,inboxService,RootService,UtilService,LocalizationService,SharedService,PartialsLoaderService,GadgetService) {
	       try{
					/*
					* Initialize the BaseController with the $scope, eventBus and restClient object 
					*/
	    	   		if(!config.params)
	    	   			config.params = {};
	    	   		config.params.uuid = RootService.generateUUID();
	    	   		
					this._super($scope,eventBus,restClient);
					this.$scope.restClient = restClient;
					this.$scope.eventBus = eventBus;
					
					$scope.config=config;
					$scope.permissionService = permissionService;
					$scope.lmService = lmService;
					$scope.inboxService = inboxService;
					$scope.rootService = RootService;
					$scope.utilService = UtilService;
					$scope.sharedService = SharedService;
					$scope.partialsLoaderService = PartialsLoaderService;
					$scope.gadgetService = GadgetService;
					
		      		$scope.$log = $log;
		      		this.$scope.instance = "taskInbox_4C99F027_0098_1034_BE81_1_Controller";
		      		$scope.logger = $scope.$log.getInstance(this.$scope.instance, $scope.sharedService.getLogLevel());
		      		$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
					
					$scope.gadgetService.setShowAcceptMultipleTimes(config.params.showAcceptMultipleTimes);
					$scope.loadAllInboxName();
					$scope.initializeGlobalPermissions();
					
					//$scope.getInboxSavedSearchesListForGadgetConfig();
					config.getInboxSavedSearchesListForGadgetConfig=$scope.getInboxSavedSearchesListForGadgetConfig;
					
					
					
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
            	  console.error("Gadget Exception in init block of taskInbox_4C99F027_0098_1034_BE81_1_Controller: "+exception);
              }
              
       },
       
       defineListeners:function(){
	   		this._super();
	   		this.eventBus.addEventListener(EventConstants.UPDATE_INBOX_TASK_LIST + '-' + this.$scope.config.params.uuid,this._handleEvents.bind(this));
			this.eventBus.addEventListener(EventConstants.ACCEPT_TASK_SUCCESSFUL,this._handleEvents.bind(this));
			this.eventBus.addEventListener(EventConstants.REFRESH_TASK_INBOX,this._handleEvents.bind(this));
			this.eventBus.addEventListener(EventConstants.GLOBAL_PERMISSION_LOADED,this._handleEvents.bind(this));
			this.eventBus.addEventListener(EventConstants.LOAD_INSTANCE_LIST_MANAGEMENT_FOR_INBOX + '_' + this.$scope.config.params.uuid,this._handleEvents.bind(this));
			this.eventBus.addEventListener(EventConstants.TLM_REGISTERED_FOR_INBOX + '_' + this.$scope.config.params.uuid,this._handleEvents.bind(this));
       },
       
       destroy : function(event) {
    	    this.eventBus.removeEventListener(EventConstants.UPDATE_INBOX_TASK_LIST + '-' + this.$scope.config.params.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.ACCEPT_TASK_SUCCESSFUL,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.REFRESH_TASK_INBOX,this._handleEvents.bind(this));
   			this.eventBus.removeEventListener(EventConstants.GLOBAL_PERMISSION_LOADED,this._handleEvents.bind(this));
   			this.eventBus.removeEventListener(EventConstants.LOAD_INSTANCE_LIST_MANAGEMENT_FOR_INBOX + '_' + this.$scope.config.params.uuid,this._handleEvents.bind(this));
   			this.eventBus.removeEventListener(EventConstants.TLM_REGISTERED_FOR_INBOX + '_' + this.$scope.config.params.uuid,this._handleEvents.bind(this));
       },
       
       _handleEvents:function(eventType,payload,context){
	   		switch(eventType){
			case EventConstants.ACCEPT_TASK_SUCCESSFUL:
				this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.ACCEPT_TASK_SUCCESSFUL));
				var pagination = this.$scope.lmService.tlmPaginationCache[TLMSourceConstants.TLM_INBOX];
				this.$scope.getTaskListForInbox(this.$scope.selectedDbID,pagination.pageNumber,pagination.pageSize, undefined, payload.refreshGrid, payload.params, true);
				break;
			case EventConstants.REFRESH_TASK_INBOX:
				this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.REFRESH_TASK_INBOX));
				var pagination = this.$scope.lmService.tlmPaginationCache[TLMSourceConstants.TLM_INBOX];
				this.$scope.getTaskListForInbox(this.$scope.selectedDbID,pagination.pageNumber,pagination.pageSize, undefined, payload.refreshGrid, payload.params);
				break;
			case EventConstants.UPDATE_INBOX_TASK_LIST + '-' + this.$scope.config.params.uuid:
				this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.UPDATE_INBOX_TASK_LIST + '-' + this.$scope.config.params.uuid));
				this.$scope.getTaskListForInbox(this.$scope.selectedDbID,payload.pageNumber,payload.pageSize, undefined, payload.refreshGrid, payload.params);
				break;
			case EventConstants.GLOBAL_PERMISSION_LOADED:
				this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.GLOBAL_PERMISSION_LOADED));
				this.$scope.canCreateGroupTask = this.$scope.permissionService.globalPermissions.createGroupTaskPrivilege;
				this.$scope.canCreateGroupTaskTemplatePrivilege=this.$scope.permissionService.globalPermissions.createGroupTaskTemplatePrivilege;
				break;
			case EventConstants.LOAD_INSTANCE_LIST_MANAGEMENT_FOR_INBOX + '_' + this.$scope.config.params.uuid:
				this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.LOAD_INSTANCE_LIST_MANAGEMENT_FOR_INBOX + '_' + this.$scope.config.params.uuid));
				this.$scope.loadInstanceListManagementForInbox();
				break;
			case EventConstants.TLM_REGISTERED_FOR_INBOX + '_' + this.$scope.config.params.uuid:
				if(this.$scope.validateConfig(this.$scope.config)){
					this.$scope.getInboxDetails();
				}
				break;
			}
       },
       
       defineScope : function() {
	       try{
		   		var _this = this;
			
				/**
				 * Validation returns TRUE if any one inbox is selected under settings. Otherwise returns FALSE.
				 */
				this.$scope.validateConfig = function(config){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "config.filterInboxSelected").replace("{1}",config.filterInboxSelected));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "config.params.inboxId").replace("{1}",config.params.inboxId));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "config.params.inboxName").replace("{1}",config.params.inboxName));
					
					
					//if(_this.$scope.config.inboxSelected && _this.$scope.config.inboxSelected != ""){
						//_this.$scope.config.params.inboxId = _this.$scope.config.inboxSelected;
						_this.$scope.config.params.inboxName = _this.$scope.config.inboxList[_this.$scope.config.params.inboxId];
					//}
					if(config.filterInboxSelected && config.filterInboxSelected.length != 0 ){
						_this.$scope.config.params.filterInboxSelected = config.filterInboxSelected;
					}
					if(isEmptyValue(config.params.inboxId) || isEmptyValue(config.params.inboxName)){
						return false;
					}else{
						return true;
					}
				};
				
				this.$scope.initializeGlobalPermissions = function() {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "initializeGlobalPermissions"));
					//Need to make the REST Call to initialize Global Permissions
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_ACCESS_PRIVILEGES.url));
					_this.restClient.invoke(REST_URLS.USER_ACCESS_PRIVILEGES, function(response) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.USER_ACCESS_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
						//RESPONSE Callback
						//Parse Permissions Object	
						_this.$scope.permissionService.loadGlobalPermissions(response);
						
					}, function() {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.USER_ACCESS_PRIVILEGES.url).replace("{1}", JSON.stringify(" ")));
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.USER_ACCESS_PRIVILEGES.url,"source":_this.$scope.instance});
					});
				};
				
				/**
				 * Get List of Inbox Names. User can configure specified Inbox for the gadget from the list
				 */
				this.$scope.loadAllInboxName=function(){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "loadAllInboxName"));
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_INBOX_GET.url));
					_this.restClient.invoke(REST_URLS.TASK_INBOX_GET, function(response,status, headers, config,$scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_INBOX_GET.url).replace("{1}", JSON.stringify(response)));
						_this.$scope.config.inboxList = [];
						if(response){
							_this.$scope.config.inboxList = response;
						}
					}, function(response,status, headers, config,$scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_INBOX_GET.url).replace("{1}", JSON.stringify(response)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK_STATUS.replace("{0}", status));
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.TASK_INBOX_GET.url,"source":_this.$scope.instance});
					},"","",_this.$$scope);
				};
								
				/**
				 * Loads inbox from task filter
				 */
				this.$scope.loadInboxFromTaskFilter = function(dbId){
					//close task details, if any
					_this.$scope.partialsLoaderService.closeTaskDetailsModal();
					//load inbox
					_this.$scope.clearLMSearch();
					_this.$scope.savedSearchSelected(dbId);
					_this.$scope.loadListManagement(dbId, true);
				};

				this.$scope.savedSearchSelected = function (dbId) {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "savedSearchSelected"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "dbId").replace("{1}",dbId));
					_this.$scope.config.params.selectedSavedSearchInGadget = dbId;
				};
				
				/**
				 * Get the Inbox Details(Saved Search List) for the selected Inbox under Settings
				 */
				this.$scope.getInboxDetails = function(){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getInboxDetails"));
					_this.$scope.resetDefaultInboxColumns();
					_this.$scope.getInboxSavedSearchesList();
				};
				
				/**
				 *  Resets the Business data columns for every Inbox Selection
				 */
				this.$scope.resetDefaultInboxColumns=function(){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "resetDefaultInboxColumns"));
					_this.$scope.selectedBusinessDataColumns=[];
					_this.$scope.notSelectedBusinessDataColumns=[];
					
				};
				
				this.$scope.loadInstanceListManagementForInbox = function(){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "loadInstanceListManagementForInbox"));
					if(_this.$scope.config.params.selectedSavedSearchInGadget && _this.$scope.config.params.selectedSavedSearchInGadget!=""){
						_this.$scope.loadListManagement(_this.$scope.config.params.selectedSavedSearchInGadget);
					}else{
						_this.$scope.loadListManagement(_this.$scope.selectedSavedSearches[0].dbID);
					}
				};
				
				/**
				 * Get the List of saved search list for the selected Inbox
				 */
				this.$scope.getInboxSavedSearchesList = function() {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getInboxSavedSearchesList"));
					
					if(_this.$scope.config.params.inboxId!="defaultInbox"){
						//_this.$scope.getBusinessDataColumns(_this.$scope.config.params.inboxId);
					}else{
						_this.$scope.lmService.businessDataColumns["defaultInbox"]=null;
						_this.$scope.businessDataColumns = null;
					}
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url));
					_this.restClient.invoke(REST_URLS.USER_FUNCTIONAL_PRIVILEGES,
						function(response) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
						_this.$scope.permissionService.loadTaskTypePermissions(response);
							if(_this.$scope.config.params.inboxId && _this.$scope.config.params.inboxName){
								_this.restClient.invoke(REST_URLS.TASK_INBOX_SAVED_SEARCH_GET, function(response) {
									var inboxSavedSearchList = response.savedSearches;
									inboxSavedSearchList = inboxSavedSearchList.filter(function(element){
										return !(element.name == DEFAULT_SAVED_SEARCH_CONSTANT.ALL_TASKS || element.name == DEFAULT_SAVED_SEARCH_CONSTANT.CRITICAL_TASKS || element.name == DEFAULT_SAVED_SEARCH_CONSTANT.THIS_WEEKS_TASKS);
									});
	
									_this.$scope.savedSearches=inboxSavedSearchList;
									_this.$scope.inboxService.updateAllSavedSearchSelections(_this.$scope.config.params.inboxId,inboxSavedSearchList);
									_this.$scope.savedSearchesForPopover=_this.$scope.inboxService.getInboxSavedSearchSelectionsForPopover(_this.$scope.config.params.inboxId);
									
									//use user preferences to show only configured saved searches
									if(typeof _this.$scope.inboxService.getInboxSavedSearchSelections(_this.$scope.config.params.inboxId)!="undefined"){
										_this.$scope.selectedSavedSearches=_this.$scope.inboxService.getInboxSavedSearchSelections(_this.$scope.config.params.inboxId);
									}else{
										_this.$scope.selectedSavedSearches=inboxSavedSearchList;
									}
	
									if(_this.$scope.selectedSavedSearches.length>0){
										_this.$scope.sharedService.getBusinessDataColumns(_this.$scope.config.params.inboxId,
													[{"name":EventConstants.LOAD_INSTANCE_LIST_MANAGEMENT_FOR_INBOX + '_' + _this.$scope.config.params.uuid,"payload":""}]);
									}
									_this.$scope.selectedSavedSearches=_this.$scope.selectedSavedSearches.reverse();
														
								}, function(response) {
									_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.TASK_INBOX_SAVED_SEARCH_GET.url,"source":_this.$scope.instance});
								},"","",_this.$scope, _this.$scope.config.params.inboxId +"/"+ _this.$scope.config.params.inboxName);
							}	
						},
						function(response) {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
							_this.$scope.partialsLoaderService.launchAlertBox(response);
						}, "",{
							"ids" : _this.$scope.config.params.inboxId
						}, _this.$scope);
				};
				
				
				
				this.$scope.getInboxSavedSearchesListForGadgetConfig = function(inboxSelected, gadgetElement) {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getInboxSavedSearchesListForGadgetConfig"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "inboxSelected").replace("{1}",inboxSelected));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "gadgetElement").replace("{1}",gadgetElement));
					
					if(inboxSelected){
						
						_this.$scope.config.params.inboxId = inboxSelected;
						_this.$scope.config.params.inboxName=_this.$scope.config.inboxList[inboxSelected];
						
					}
					if(_this.$scope.inboxId!="defaultInbox"){
						//_this.$scope.getBusinessDataColumns(_this.$scope.config.params.inboxId);
					}else{
						_this.$scope.lmService.businessDataColumns["defaultInbox"]=null;
						_this.$scope.businessDataColumns = null;
					}
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url));
					_this.restClient.invoke(REST_URLS.USER_FUNCTIONAL_PRIVILEGES,
						function(response) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
						_this.$scope.permissionService.loadTaskTypePermissions(response);
							if(_this.$scope.config.params.inboxId && _this.$scope.config.params.inboxName){
								
								_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_INBOX_SAVED_SEARCH_GET.url));
								_this.restClient.invoke(REST_URLS.TASK_INBOX_SAVED_SEARCH_GET, function(response) {
									_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_INBOX_SAVED_SEARCH_GET.url).replace("{1}", JSON.stringify(response)));
									var inboxSavedSearchList = response.savedSearches;
									inboxSavedSearchList = inboxSavedSearchList.filter(function(element){
										return !(element.name == DEFAULT_SAVED_SEARCH_CONSTANT.ALL_TASKS || element.name == DEFAULT_SAVED_SEARCH_CONSTANT.CRITICAL_TASKS || element.name == DEFAULT_SAVED_SEARCH_CONSTANT.THIS_WEEKS_TASKS);
									});
	
									_this.$scope.savedSearches=inboxSavedSearchList;
									_this.$scope.inboxService.updateAllSavedSearchSelections(_this.$scope.config.params.inboxId,inboxSavedSearchList);
									//_this.$scope.savedSearchesForPopover=_this.$scope.inboxService.getInboxSavedSearchSelectionsForPopover(_this.$scope.config.params.inboxId);
									
									var selectedSavedSearchesInConfig = "";
									
									//use user preferences to show only configured saved searches
									if(typeof _this.$scope.inboxService.getInboxSavedSearchSelections(_this.$scope.config.params.inboxId)!="undefined"){
										selectedSavedSearchesInConfig=_this.$scope.inboxService.getInboxSavedSearchSelections(_this.$scope.config.params.inboxId);
									}else{
										selectedSavedSearchesInConfig=inboxSavedSearchList;
									}
									_this.$scope.config.selectedSavedSearchesInConfig=selectedSavedSearchesInConfig.reverse();
									if(gadgetElement){
										//update the config in gadget-element as well
										gadgetElement.config.selectedSavedSearchesInConfig=selectedSavedSearchesInConfig.reverse();
									}

														
								}, function(response) {
									_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_INBOX_SAVED_SEARCH_GET.url).replace("{1}", JSON.stringify(response)));
									_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.TASK_INBOX_SAVED_SEARCH_GET.url,"source":_this.$scope.instance});
								},"","",_this.$scope, _this.$scope.config.params.inboxId +"/"+ _this.$scope.config.params.inboxName);
							}	
						},
						function(response) {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
							_this.$scope.partialsLoaderService.launchAlertBox(response);
						}, "",{
							"ids" : _this.$scope.config.params.inboxId
						}, _this.$scope);
				};
				
				/**
				 * Save the saved search selection per Inbox
				 */
				this.$scope.applySavedSearchSelections=function(inboxId,savedSearchSelections){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "applySavedSearchSelections"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "inboxId").replace("{1}",inboxId));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchSelections").replace("{1}",savedSearchSelections));
					
					inboxId = _this.$scope.config.params.inboxId;
					if(savedSearchSelections.length==0){
						var alertMessage="Select at least one Saved Search for Inbox";			
						_this.$scope.partialsLoaderService.launchAlertBox(alertMessage);
						return;
					}
					_this.$scope.inboxService.updateInboxSavedSearchSelections(inboxId,savedSearchSelections);
					_this.$scope.rootService.updateUserPreference("inboxSavedSearchSelections",JSON.stringify(_this.$scope.inboxService.inboxSavedSearchSelectons),true);
					
					
					_this.$scope.$apply(function(){
						_this.$scope.selectedSavedSearches=_this.$scope.inboxService.getInboxSavedSearchSelections(inboxId);
						
						if(_this.$scope.utilService.isDefined(_this.$scope.selectedDbID)){
							var filterValue = _this.$scope.selectedSavedSearches.filter(function(element){
								return (element.dbID == _this.$scope.selectedDbID);
							});
							
							if(filterValue.length <=0){ // If selected Saved search is removed from the filter, load the first saved search from the selected list
								_this.$scope.loadListManagement(_this.$scope.selectedSavedSearches[0].dbID);
							}
						}
						
						
					});
				};
				
				
				/**
				 * Change the color of icon on selection
				 */
				this.$scope.changeIconColor = function(keylinkName){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "changeIconColor"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "keylinkName").replace("{1}",keylinkName));
					jQuery("#inbox-lhs-filter").find(".lhs-icon").each(function(){
						var selectedElement=jQuery(this);
						
						var c = keylinkName;
						
						c = "inbox-keylink-" +c.toLowerCase().replace(/ /g,"-").replace(/'/g,"");
						
	
						if(selectedElement.attr('ng-switch-when') == keylinkName){
							var blackClass = c+"-black";
							selectedElement.removeClass(blackClass);
							var whiteClass = blackClass.replace("black","white");
							selectedElement.addClass(whiteClass);
						}
						else{
							c=selectedElement.attr('ng-switch-when');
							c = "inbox-keylink-" +c.toLowerCase().replace(/ /g,"-").replace(/'/g,"");
							var whiteClass = c+"-white";
							if(selectedElement.hasClass(whiteClass)){
								selectedElement.removeClass(whiteClass);
								var blackClass = whiteClass.replace("white","black");
								selectedElement.addClass(blackClass);
							}
						}
					});
				};
				
				/**
				 *  Get the Task List for Selected Saved Search
				 */
				this.$scope.getTaskListForInbox=function(dbId,pageNumber,pageSize,clearSearch, refreshGrid, params, includeSearchTerms){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTaskListForInbox"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "dbId").replace("{1}",dbId));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNumber").replace("{1}",pageNumber));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}",pageSize));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "clearSearch").replace("{1}",clearSearch));
					
					var searchQuery ={};
					if(clearSearch){
						//_this.$scope.clearTLMSearchBox(false);	
						_this.$scope.lmService.clearTLMSearchQuery(_this.$scope.config.params.inboxId,TLMSourceConstants.TLM_INBOX);
					}
	
					if(_this.$scope.lmService && _this.$scope.lmService.tlmSearchQuery && _this.$scope.lmService.tlmSearchQuery[_this.$scope.config.params.inboxId +"-TLM_INBOX"]){
						searchQuery = JSON.parse(_this.$scope.lmService.tlmSearchQuery[_this.$scope.config.params.inboxId + "-TLM_INBOX"]);
					}else{
						searchQuery["pageCountReq"]="true";
						searchQuery["searchInbox"]="true";
					}
					
					searchQuery["pageNum"] = pageNumber;
					searchQuery["pageSize"] = pageSize;
					
					/**********************************CUSTOM CODE***************************************************************/

					// We always want to implement ascending sort for caseworker inbox
					searchQuery["sortField"]="taskID";
					searchQuery["sortAscending"]="true";
						
					_this.$scope.lmService.updateTLMSearchQuery(_this.$scope.config.params.inboxId,_this.$scope.source,JSON.stringify(searchQuery));
					
//					if(params){
//						searchQuery["sortField"]=params.field;
//						searchQuery["sortAscending"]=params.sortAsc;
//						//scope.tlmService.tlmSearchQuery[inboxId+"-TLM_INBOX"] = JSON.stringify(searchQuery);
//						_this.$scope.lmService.updateTLMSearchQuery(_this.$scope.config.params.inboxId,_this.$scope.source,JSON.stringify(searchQuery));
//					}
					
					/**********************************END CUSTOM CODE***************************************************************/

					var includeBusinessData = false;
					var businessDataFields = _this.$scope.sharedService.getTLMBusinessDataFieldsPerTaskType(_this.$scope.config.params.inboxId);
					if(businessDataFields && businessDataFields.length>0){
						includeBusinessData=true;
					}
					searchQuery["includeBusinessData"]=includeBusinessData;
					
					//Filtering option implementation
					
					if(_this.$scope.config.params.filterInboxSelected && _this.$scope.config.params.filterInboxSelected.length != 0 ){
						var values = Object.values(_this.$scope.config.inboxList);
						var keys = Object.keys(_this.$scope.config.inboxList);
						var filters = [];
						for(var i = 0 ; i < _this.$scope.config.params.filterInboxSelected.length; i++){
							var index = values.indexOf(_this.$scope.config.params.filterInboxSelected[i]);
							filters[i] = {"termName":"taskTypeID","operator":"<>","termValue":keys[index]};
						}
						
						searchQuery["searchTerms"]=filters;
					}

					if (includeSearchTerms && _this.$scope.savedSearches && _this.$scope.savedSearches.length > 0) {
						var savedSearchMatch;
						for (var i = 0 ; i < _this.$scope.savedSearches.length; i++) {
							var savedSearch = _this.$scope.savedSearches[i];
							if (savedSearch.dbID && savedSearch.dbID === dbId) {
								savedSearchMatch = savedSearch;
								break;
							}
						}
						var searchTerms = savedSearchMatch && savedSearchMatch.searchTerms;
						var isArray = false;
						var newSearchTerms;
						if (searchTerms.length && searchTerms.length > 0) {
							isArray = true;
						}
						if (searchTerms) {
							if (isArray) {
								newSearchTerms = [];
								for (var j = 0; j < searchTerms.length; j++) {
									var newSearchTerm = {};
									_this.$scope.assignProps(newSearchTerm, searchTerms[j]);
									newSearchTerm.operator = searchTerms[j].termName === 'collaborationProcessID' ? searchTerms[j].termValue : '=';
									newSearchTerms.push(newSearchTerm);
								}
							} else {
								newSearchTerms = {};
								_this.$scope.assignProps(newSearchTerms, searchTerms);
								newSearchTerms.operator = searchTerms.termName === 'collaborationProcessID' ? 'is not null' : '=';
							}
							if (searchQuery["searchTerms"]) {
								searchQuery.searchTerms = _this.$scope.assignProps(newSearchTerms, searchQuery["searchTerms"]);
							} else {
								searchQuery.searchTerms = newSearchTerms;
							}
						}
					}
					
					var searchQueryJson = JSON.stringify(searchQuery);
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_INBOX_TASK_LIST_POST.url));
					_this.restClient.invoke(REST_URLS.TASK_INBOX_TASK_LIST_POST, function(response) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_INBOX_TASK_LIST_POST.url).replace("{1}", JSON.stringify(response)));
						var taskList=response.tasks;
						var taskGridRowsInbox = [];
						for(var i in taskList){
							if(taskList.hasOwnProperty(i)){
								var row = {};
								taskList[i].inboxName=_this.$scope.config.params.inboxName;
								row=setTaskDataForTreeGrid(row,taskList[i],	_this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CUURENT_USER_ID),TLMSourceConstants.TLM_INBOX,_this.$scope);
								row.showChildren=false;
								row.indent=0;//added
								row._collapsed=true;
								taskGridRowsInbox.push(row);
							}
						}
						_this.$scope.taskGridRowsInbox = angular.copy(taskGridRowsInbox);
						_this.$scope.originalGridRows = taskGridRowsInbox;
						_this.$scope.totalRecords = response.totalRecords;
						
						_this.$scope.lmService.setTLMPaginationCache(TLMSourceConstants.TLM_INBOX, pageNumber,pageSize,response.totalRecords);
						
						response["taskTypeId"] = "";
						response["uuid"] = _this.$scope.config.params.uuid;
						//scope.eventBus.fireEvent(EventConstants.TLM_EVENT_LOAD_INBOX_TASK_LIST,JSON.stringify(scope.taskGridRowsInbox),scope);
						if(refreshGrid){
							var taskTypeId = _this.$scope.config.params.inboxId;
							var paginationData = {
								"totalRecords" : response.totalRecords,
								"pageSize" : pageSize,
								"pageNum" : pageNumber
							};
							refreshGrid(taskTypeId, TLMSourceConstants.TLM_INBOX, taskGridRowsInbox, paginationData,_this.$scope);
						} else {							
							_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.REFRESH_LIST_INBOX + "_" + _this.$scope.config.params.uuid));
							_this.eventBus.fireEvent(EventConstants.REFRESH_LIST_INBOX + "_" + _this.$scope.config.params.uuid,response);
						}
						
						
					}, function(response) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_INBOX_TASK_LIST_POST.url).replace("{1}", JSON.stringify(response)));
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.TASK_INBOX_TASK_LIST_POST.url,"source":_this.$scope.instance});
					},"",searchQueryJson,_this.$scope,_this.$scope.config.params.inboxId +"/"+ dbId);
					
				};

				this.$scope.assignProps = function(sourceObj, targetObj) {
					for (var property in targetObj) {
						if (targetObj.hasOwnProperty(property)) {
							sourceObj[property] = targetObj[property];
						}
					}
				}
				
				/**
				 * Clear List management Search Query, if any
				 */
				this.$scope.clearLMSearch = function(){
					_this.$scope.eventBus.fireEvent(EventConstants.CLEAR_LM_SEARCH_BOX+ '_'+ _this.$scope.config.params.uuid,{"source" : TLMSourceConstants.TLM_INBOX});
				};
				
				/**
				 * Load List Management on Saved Search Selection
				 */
				this.$scope.loadListManagement=function(dbId, includeSearchTerms){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "loadListManagement"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "dbId").replace("{1}",dbId));
					_this.$scope.getTaskListForInbox(dbId,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER,PAGE_CONSTANTS.DEFAULT_PAGE_SIZE, null, null, null, includeSearchTerms);
					_this.$scope.selectedDbID=dbId;	
					_this.$scope.config.params.selectedSavedSearchInGadget=dbId;
					_this.$scope.lmService.setSelectedSavedSearchInGadget(_this.$scope.config.params.uuid,dbId);
					//_this.$scope.loadInboxFromSavedSearch(dbId);
				};				
				
	       }catch(exception){
	    	   console.error("Gadget Exception in defineScope block of taskInbox_4C99F027_0098_1034_BE81_1_Controller: "+exception);
	       }  
       },
});
/*
* Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
*/
taskInbox_4C99F027_0098_1034_BE81_1_Controller.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','config','PermissionService','ListManagementService','InboxService','RootService','UtilService','LocalizationService','SharedService','PartialsLoaderService','GadgetService'];

