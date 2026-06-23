// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
* instanceListManagement
* 
* This function provides an AngularJS Controller for the gadget. It should contain the business logic to control the flow of the data in the gadget. 
* Refer to https://docs.angularjs.org/guide/controller
*/
     var instanceListManagement_0EC66CE8_FFD7_1033_8C36_1_Controller = BaseController.extend({
       
       /** Constructor function to handle the initialization of the controller. 
       */
       init : function($scope, restClient,eventBus,$log,config,LMService,PermissionService,LocalizationService, ProcessService, RootService,
    		   GadgetService,UtilService,SharedService,PeoplePickerService,PartialsLoaderService,CaseService,CaseLookupService) {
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
	              var _this=this.$scope;
	              this.$scope.config = config;
	              this.$scope.taskTypeId = config.params.typeId; 
	              this.$scope.config.uuid = this.uuid;
	              this.$scope.restClient = restClient;
	              this.$scope.eventBus = eventBus;
	              this.$scope.lmService = LMService;
		    	  this.$scope.permissionService = PermissionService;
		    	  this.$scope.rootService = RootService;
		    	  this.$scope.processService = ProcessService;
		    	  this.$scope.gadgetService = GadgetService;
		    	  this.$scope.utilService = UtilService;
		    	  this.$scope.sharedService = SharedService;
		    	  this.$scope.partialsLoaderService = PartialsLoaderService;
  		    	  this.$scope.caseService = CaseService;
  		    	  this.$scope.caseLookupService = CaseLookupService;
				  this.$scope.$log = $log;
				  this.$scope.hasAdminRole = this.$scope.sharedService.getUserPreferenceByName('hasAdminRole');
		    	  this.$scope.peoplePickerService = PeoplePickerService;
	    		  this.$scope.peoplePickerTemplateURL = "/bcgadgetscommon/gadgets/instanceListManagement/views/peoplePickerPartials.html";
	    		  this.$scope.PEOPLE_PICKER_SOURCE_CONSTANT = {
	    				  "ASSIGN_TO" 	: "ASSIGN_TO",
	    				  "ACCEPT_FOR"	: "ACCEPT_FOR",
	    				  "DELEGATE"	: "DELEGATE"
	    		  };
	    		  
		    	  this.$scope.instance = "instanceListManagement_0EC66CE8_FFD7_1033_8C36_1_Controller";
	    	   	  this.$scope.logger = this.$scope.$log.getInstance(this.$scope.instance, this.$scope.sharedService.getLogLevel());
	    	   	  this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
	    	   	  
	    	   	  this.$scope.getPreferences();
	              /* Initialize scope functions here, if required.
	              */
	              //this.$scope.restInvocation();
	
				this.$scope.taskTypePermissions = null;
	    		
	    		$scope.savedSearchShowHideText = MessageConstants.SHOW_DETAILS;
	    		this.$scope.selectedBadges = [];
	    		this.$scope.badgeType = '1';
	            //adding uuid to scope object to be used in view
	    		this.$scope.uuid = this.uuid;
	    		
	      		this.$scope.$on("localizeResourcesUpdated", function(event,object){
	      			$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED + "localizeResourcesUpdated");
	    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
	    		});
	    		
	    		if(LocalizationService.dictionary){
	    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
	    		}
	    		
	    		//load candybar data as per configuration
	    		this.$scope.loadTypeNames(this.$scope.config);
	    		
	    		if(this.$scope.validateConfig(config) == true){
	    			this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG));
	    			if(this.$scope.utilService.isUnDefined(this.$scope.permissionService.globalPermissions.createGroupTaskPrivilege)){
	    				this.$scope.initializeGlobalPermissions();
	    			}else{
	    				this.$scope.canCreateGroupTask = this.$scope.permissionService.globalPermissions.createGroupTaskPrivilege;
	    				this.$scope.canCreateGroupTaskTemplatePrivilege=this.$scope.permissionService.globalPermissions.createGroupTaskTemplatePrivilege;
	    			}
	    			if(this.$scope.config.params.type == LIST_MANAGEMENT_CONSTANT.TLM_TABLE || this.$scope.config.params.type == LIST_MANAGEMENT_CONSTANT.INBOX){
	    				this.$scope.lmService.initTLMPagination();
	    				this.$scope.lmService.initDefaultQuery();
	    				this.$scope.initListManagementColumnConfig();
	    			}else if (this.$scope.config.params.type == LIST_MANAGEMENT_CONSTANT.PLM_TABLE){
	    				this.$scope.processService.initPlmPaginationCache(this.$scope.config.params.typeId,this.$scope.uuid,PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER, PAGE_CONSTANTS.DEFAULT_PAGE_SIZE);
	    				this.$scope.initPLMColumnConfig();
	    				//this.$scope.getProcessInstances(this.$scope.config.params.typeId,undefined,'1',1,10,this.$scope.uuid);
	    			}
	    			else if (this.$scope.config.params.type == LIST_MANAGEMENT_CONSTANT.CLM_TABLE){
	    				this.$scope.caseSource = null;
	    				this.$scope.selectedCaseTypeId = null;		//caseTypeID
	    				this.$scope.caseSavedSearchId = "select";	//saved search ID
	    				this.$scope.keyLinkSavedSearchId = null;	//for keylinks	
	    				this.$scope.customSearchValue = null;		//for custom search
	    				this.$scope.lmService.initTLMPagination();
	    				this.$scope.initCLMColumnConfig();
	    			}
	    			this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}",LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG));
	    		}
	    		
/*	    		this.$scope.$on('widgetConfigChanged', function(){
	    			alert("changed");
	    		});*/
	    		
	    	this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
	              
	       }catch(exception){
	    	   console.error("Gadget Exception in init block of instanceListManagement_0EC66CE8_FFD7_1033_8C36_1_Controller: "+exception);
	        }
              
       },
       
       defineListeners:function(){
            this._super();
            this.eventBus.addEventListener(EventConstants.LOAD_ALL_TYPES_LM +'_'+ this.uuid,this._handleEvents.bind(this));
            this.eventBus.addEventListener(EventConstants.REFRESH_LIST_INBOX + '_'+ this.uuid,this._handleEvents.bind(this));
            this.eventBus.addEventListener(EventConstants.REFRESH_LIST_TLM + '_'+ this.uuid,this._handleEvents.bind(this));
            this.eventBus.addEventListener(EventConstants.TLM_COLUMN_CONFIGURED + '_'+ this.uuid,this._handleEvents.bind(this));
            this.eventBus.addEventListener(EventConstants.GLOBAL_PERMISSION_LOADED + '_'+ this.uuid,this._handleEvents.bind(this));
            this.eventBus.addEventListener(EventConstants.LOAD_TASK_TYPE_PERMISSION_MYINBOX + '_'+ this.uuid,this._handleEvents.bind(this));
            this.eventBus.addEventListener(EventConstants.TASK_TYPE_PERMISSION_LOADED + '_'+ this.uuid ,this._handleEvents.bind(this));
            this.eventBus.addEventListener(EventConstants.REFRESH_LIST_PLM + '_'+ this.uuid,this._handleEvents.bind(this));
            this.eventBus.addEventListener(EventConstants.REFRESH_PLM_GADGET_ON_CLOSE + '_'+ this.uuid,this._handleEvents.bind(this));
            this.eventBus.addEventListener(EventConstants.PLM_COLUMN_CONFIGURED + '_'+ this.uuid,this._handleEvents.bind(this));
            this.eventBus.addEventListener(EventConstants.LOAD_TASK_INSTANCES + '_'+ this.uuid,this._handleEvents.bind(this));
            this.eventBus.addEventListener(EventConstants.LOAD_CASE_INSTANCES + '_'+ this.uuid,this._handleEvents.bind(this));
            this.eventBus.addEventListener(EventConstants.REFRESH_CLM_KEYLINKS + '_'+ this.uuid,this._handleEvents.bind(this));
            this.eventBus.addEventListener(EventConstants.REFRESH_LIST_TASK_CHILDREN + '_'+ this.uuid,this._handleEvents.bind(this));
            this.eventBus.addEventListener(EventConstants.GET_LIST_MANAGEMENT_TABLE_DATA + '_'+ this.uuid,this._handleEvents.bind(this));

      		this.eventBus.addEventListener(EventConstants.COLLABORATION_TASK_CREATED,this._handleEvents.bind(this));
      		
      		this.eventBus.addEventListener(EventConstants.SAVE_ILM_CONFIG_COLUMNS+ '_'+ this.uuid, this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.CLEAR_LM_SEARCH_BOX+ '_'+ this.uuid, this._handleEvents.bind(this)); 
      		this.eventBus.addEventListener(EventConstants.LM_CUSTOM_SEARCH_CARET_CLICK_EVENT+ '_'+ this.uuid, this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.LOAD_CASE_RECORD_ACTIONS+ '_'+ this.uuid, this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.LAUNCH_CASE_BULK_ACTION_CLAIM+ '_'+ this.uuid, this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.LAUNCH_CASE_BULK_ACTION_ASSIGNED_TO+ '_'+ this.uuid, this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.INVOKE_BULK_ACTION_ASSIGNED_TO+ '_'+ this.uuid, this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.CASE_ACTION_SUCCESS+ '_'+ this.uuid, this._handleEvents.bind(this));
      		this.eventBus.addEventListener(EventConstants.LM_ROW_SELECTED+ '_'+ this.uuid, this._handleEvents.bind(this));
      	},
       
       destroy : function(event) {
	    	// destroy your listeners
    	    this.eventBus.removeEventListener(EventConstants.LOAD_ALL_TYPES_LM +'_' +this.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.REFRESH_LIST_INBOX +'_'+ this.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.REFRESH_LIST_TLM + '_'+ this.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.TLM_COLUMN_CONFIGURED + '_'+ this.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.GLOBAL_PERMISSION_LOADED + '_'+ this.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.LOAD_TASK_TYPE_PERMISSION_MYINBOX + '_'+ this.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.TASK_TYPE_PERMISSION_LOADED + '_' + this.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.REFRESH_LIST_PLM + '_'+ this.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.REFRESH_PLM_GADGET_ON_CLOSE + '_'+ this.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.PLM_COLUMN_CONFIGURED + '_'+ this.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.LOAD_TASK_INSTANCES + '_'+ this.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.LOAD_CASE_INSTANCES + '_'+ this.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.REFRESH_CLM_KEYLINKS + '_'+ this.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.REFRESH_LIST_TASK_CHILDREN + '_'+ this.uuid,this._handleEvents.bind(this));
    	    this.eventBus.removeEventListener(EventConstants.GET_LIST_MANAGEMENT_TABLE_DATA + '_'+ this.uuid,this._handleEvents.bind(this));
    	    
	   		this.eventBus.removeEventListener(EventConstants.COLLABORATION_TASK_CREATED,this._handleEvents.bind(this));
	   		
	   		this.eventBus.removeEventListener(EventConstants.SAVE_ILM_CONFIG_COLUMNS+ '_'+ this.uuid, this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.CLEAR_LM_SEARCH_BOX+ '_'+ this.uuid, this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.LM_CUSTOM_SEARCH_CARET_CLICK_EVENT+ '_'+ this.uuid, this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.LOAD_CASE_RECORD_ACTIONS+ '_'+ this.uuid, this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.LAUNCH_CASE_BULK_ACTION_CLAIM+ '_'+ this.uuid, this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.LAUNCH_CASE_BULK_ACTION_ASSIGNED_TO+ '_'+ this.uuid, this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.INVOKE_BULK_ACTION_ASSIGNED_TO+ '_'+ this.uuid, this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.CASE_ACTION_SUCCESS+ '_'+ this.uuid, this._handleEvents.bind(this));
	   		this.eventBus.removeEventListener(EventConstants.LM_ROW_SELECTED+ '_'+ this.uuid, this._handleEvents.bind(this));
       },
       
       _handleEvents:function(eventType,payload,context){
		    	 var _this = this;
		    	 var uuid = '';
		    	//extracting event name from uuid
		 	 	if(typeof payload != 'undefined' && payload['uuid']){
		 	 		uuid = payload['uuid'];
		 	 	}
				// handle your events
				switch(eventType){
				case EventConstants.TASK_TYPE_PERMISSION_LOADED + '_'+ this.uuid:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}",EventConstants.TASK_TYPE_PERMISSION_LOADED + '_'+ this.uuid));
					if(! _this.$scope.isKeyLink){
						if(payload == _this.$scope.config.params.typeId){
							var taskTypeId = payload;
							var source = context;
							_this.$scope.sharedService.getBusinessDataColumns(taskTypeId,[{"name":EventConstants.LOAD_TASK_INSTANCES + '_' + _this.$scope.uuid,"payload":taskTypeId,"context":context},
							                                                             {"name":EventConstants.GET_LIST_MANAGEMENT_TABLE_DATA + '_' + _this.$scope.uuid,"payload":_this.$scope.config.params}]);
						}
					}
					this.$scope.taskTypePermissions = this.$scope.permissionService.getTaskTypePermissions(_this.$scope.config.params.typeId);
					break;
				case EventConstants.LOAD_CASE_INSTANCES + '_'+ this.uuid:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.LOAD_CASE_INSTANCES));
					var caseTypeId = _this.$scope.config.params.typeId;
					var pageNum = _this.$scope.lmService.tlmPaginationCache[context].pageNumber;
					var pageSize = _this.$scope.lmService.tlmPaginationCache[context].pageSize;
					_this.$scope.getCaseList(caseTypeId, 0, pageNum,pageSize, context, _this.$scope.customSearchValue, _this.$scope.caseSavedSearchId);
					break;
				case EventConstants.REFRESH_CLM_KEYLINKS + '_'+ this.uuid:
					if(payload.caseSavedSearchId){
						_this.$scope.caseSavedSearchId = payload.caseSavedSearchId;
						var caseTypeId = _this.$scope.config.params.typeId;
						var pageNum = _this.$scope.lmService.tlmPaginationCache[context].pageNumber;
						var pageSize = _this.$scope.lmService.tlmPaginationCache[context].pageSize;
						_this.$scope.getCaseList(caseTypeId, 0, pageNum,pageSize, context, _this.$scope.customSearchValue, _this.$scope.caseSavedSearchId);
						jQuery("#search-text-lm-"+_this.uuid).val(PlaceholderConstants.CUSTOM_SEARCH_PLACEHOLDER);
					}
					break;
				case EventConstants.GET_LIST_MANAGEMENT_TABLE_DATA + '_' + this.uuid:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}",EventConstants.GET_LIST_MANAGEMENT_TABLE_DATA + '_' + this.uuid));
					_this.$scope.getTableData(_this.$scope.config.params);
					break;
				case EventConstants.REFRESH_LIST_TLM + '_'+ this.uuid:
						_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}",EventConstants.REFRESH_LIST_TLM + '_'+ this.uuid));
						if(payload.taskTypeId == _this.$scope.config.params.typeId){
							if(payload.dataType && payload.dataType == "keyLink"){
								_this.$scope.isKeyLink = true;
								_this.$scope.keyLinkData = angular.copy(payload);
								if(! _this.$scope.tlmDefaultViewColumns)
									_this.$scope.initListManagementColumnConfig();
								else
									_this.$scope.updateTLMTable(payload);
							} 
							else 
								if(payload.source == "TLM_TASKTYPE")
									_this.$scope.getTableData(_this.$scope.config.params);
							
						}
					break;
				case EventConstants.REFRESH_LIST_TASK_CHILDREN + '_'+ this.uuid:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}",EventConstants.REFRESH_LIST_TASK_CHILDREN + '_'+ this.uuid));
					if(payload.taskTypeId == _this.$scope.config.params.typeId){
						_this.$scope.updateTLMTable(payload.response, true);
					}
				break;
				case EventConstants.REFRESH_LIST_PLM + '_'+ this.uuid:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}",EventConstants.REFRESH_LIST_PLM + '_'+ this.uuid));
					if(payload.pKey == _this.$scope.config.params.typeId){
						_this.$scope.badgeType = payload.badgeType;
						this.$scope.getProcessInstances(this.$scope.config.params.typeId,payload.index,payload.badgeType,1,10,this.$scope.uuid);
					}
					break;
				case EventConstants.REFRESH_LIST_INBOX + '_'+ this.uuid:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}",EventConstants.REFRESH_LIST_INBOX + '_'+ this.uuid));
					_this.$scope.initListManagementColumnConfig(payload);
					break;
				case EventConstants.LOAD_ALL_TYPES_LM + '_' + this.uuid:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}",EventConstants.LOAD_ALL_TYPES_LM + '_' + this.uuid));
					if(payload.pKey == _this.$scope.config.params.typeId || payload.typeId == _this.$scope.config.params.typeId )
						_this.$scope.loadAllTypes(payload);
					break;
				case EventConstants.PLM_COLUMN_CONFIGURED + '_'+ this.uuid:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}",EventConstants.PLM_COLUMN_CONFIGURED + '_'+ this.uuid));
					if(payload.pKey == _this.$scope.config.params.typeId)
						this.$scope.getProcessInstances(this.$scope.config.params.typeId,undefined,payload.type,1,10,this.$scope.uuid);
					break;
				case EventConstants.REFRESH_PLM_GADGET_ON_CLOSE + '_'+ this.uuid:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}",EventConstants.REFRESH_PLM_GADGET_ON_CLOSE + '_'+ this.uuid));
					if(payload.pKey == _this.$scope.config.params.typeId){
						var pKey = payload.pKey;
			 	 	 	this.$scope.getProcessInstances(pKey,undefined,_this.$scope.selectedPLMType,_this.$scope.pageNumPLM,_this.$scope.pageSizePLM,this.$scope.uuid);
					}
					break;
				case EventConstants.TLM_COLUMN_CONFIGURED + '_'+ this.uuid:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.TLM_COLUMN_CONFIGURED + '_'+ this.uuid));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "LIST_MANAGEMENT_TYPE").replace("{1}",_this.$scope.config.params.type));
					
					if(_this.$scope.config.params.type == LIST_MANAGEMENT_CONSTANT.TLM_TABLE){
						if(payload.typeId == _this.$scope.config.params.typeId){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isKeyLink").replace("{1}",_this.$scope.isKeyLink));
							if(_this.$scope.isKeyLink)
								_this.$scope.updateTLMTable(_this.$scope.keyLinkData);
							else
								this.$scope.permissionService.initTaskTypePermission(this.$scope,this.$scope.config.params.typeId,"TLM_TASKTYPE");
						}
					}else{
						_this.$scope.updateTLMTable(payload);
					}
					break;
				case EventConstants.COLLABORATION_TASK_CREATED:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.COLLABORATION_TASK_CREATED));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "childTaskCount").replace("{1}",_this.$scope.lmService.childTaskCount));
					if(_this.$scope.lmService.childTaskCount < 200){
						_this.$scope.getTaskChildren(payload,"TLM_TASKTYPE",true);
					}else{
						var refreshElement = jQuery(".cb-table").closest("[id="+_this.$scope.config.params.typeId+"_TLM]").find(".pagination-load");
						if(refreshElement)
							refreshElement.trigger( "click" );
					}
					break;
				case EventConstants.GLOBAL_PERMISSION_LOADED + '_'+ this.uuid:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}",EventConstants.GLOBAL_PERMISSION_LOADED + '_'+ this.uuid ));
					_this.$scope.canCreateGroupTask = _this.$scope.permissionService.globalPermissions.createGroupTaskPrivilege;
					_this.$scope.canCreateGroupTaskTemplatePrivilege=_this.$scope.permissionService.globalPermissions.createGroupTaskTemplatePrivilege;
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "canCreateGroupTask").replace("{1}",_this.$scope.canCreateGroupTask));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "canCreateGroupTaskTemplatePrivilege").replace("{1}",_this.$scope.canCreateGroupTaskTemplatePrivilege));
					
					break;	
				case EventConstants.LOAD_TASK_TYPE_PERMISSION_MYINBOX + '_'+ this.uuid:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.LOAD_TASK_TYPE_PERMISSION_MYINBOX + '_'+ this.uuid));
					var taskTypeId=payload;
					var scope=context;
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url));
					this.restClient.invoke(REST_URLS.USER_FUNCTIONAL_PRIVILEGES,
							function(response, status, headers, config, $scope) {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
								scope.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_MYINBOX_LOADED + '_' + scope.uuid,response,scope);
							},
							function(response, status, headers,	config, $scope) {
								console.log(response);
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
								scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message": MessageConstants.RESTCALL_ERROR  + REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url,"source":_this.$scope.instance});
							}, "",{
								"ids" : taskTypeId
							}, scope);
					break;
				case EventConstants.LOAD_TASK_INSTANCES + '_'+ this.uuid:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.LOAD_TASK_INSTANCES + '_'+ this.uuid));
					//dispatches event to be handled by taskInbox controller
					var payload = {};
					payload.pageNumber = _this.$scope.lmService.tlmPaginationCache[TLMSourceConstants.TLM_INBOX].pageNumber;
					payload.pageSize = _this.$scope.lmService.tlmPaginationCache[TLMSourceConstants.TLM_INBOX].pageSize;
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.UPDATE_INBOX_TASK_LIST).replace("{1}",JSON.stringify(payload)));
					_this.$scope.eventBus.fireEvent(EventConstants.UPDATE_INBOX_TASK_LIST + '-'+ _this.$scope.uuid,payload);
					break;
					
				case EventConstants.SAVE_ILM_CONFIG_COLUMNS+ '_'+ this.uuid:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.SAVE_ILM_CONFIG_COLUMNS+ '_'+ this.uuid));
					_this.$scope.config.params.selectedColumns = angular.copy(payload.columnSelections);
					_this.$scope.config.params.businessSelectedColumns = angular.copy(payload.businessDataColumnSelections); 
					//_this.$scope.config.getSelectedColumns(_this.$scope.config);
					_this.$scope.config.getNonSelectedColumns(_this.$scope.config);
					_this.$scope.config.getBusinessDataColumnsForLM(_this.$scope.config);
					break;
				case EventConstants.CLEAR_LM_SEARCH_BOX + '_' + this.$scope.config.params.uuid:
					 switch(_this.$scope.config.params.type){
					 case LIST_MANAGEMENT_CONSTANT.TLM_TABLE:
					 case LIST_MANAGEMENT_CONSTANT.TLM_INBOX:
					 case LIST_MANAGEMENT_CONSTANT.INBOX:
						 _this.$scope.clearTLMSearchBox(_this.$scope.config.params.typeId,true,payload.source, jQuery("#search-text-lm-" +_this.$scope.config.params.uuid));
						_this.$scope.lmService.clearTLMSearchQuery(_this.$scope.config.params.typeId,payload.source);
						 break;
					 case LIST_MANAGEMENT_CONSTANT.PLM_TABLE:
						 _this.$scope.clearPLMSearchBox(_this.$scope.config.params.uuid,false,true);
						 break;
					 }
					break;
				case EventConstants.LM_CUSTOM_SEARCH_CARET_CLICK_EVENT + '_' + this.uuid:
					if(_this.$scope.config.params.type == LIST_MANAGEMENT_CONSTANT.CLM_TABLE){
						_this.$scope.fetchCaseSavedSearches(_this.$scope.selectedCaseTypeId, payload);
					}
					break;
				case EventConstants.LOAD_CASE_RECORD_ACTIONS + '_' + this.uuid:
					var caseInstanceId = payload.caseInstanceId;
					var caseTypeId = payload.caseTypeId;
					_this.$scope.caseService.getCaseActions(caseInstanceId, caseTypeId, _this.$scope);
					break;
				case EventConstants.LAUNCH_CASE_BULK_ACTION_CLAIM + '_' + this.uuid:
					var params = {};
					params.caseTypeId = payload.caseTypeId;
					params.caseIds =payload.caseIds;
					params.actionType = payload.actionType;
					if(payload.caseTypeId){
						params.caseTypeId = payload.caseTypeId;
					} else {
						params.caseTypeId = _this.$scope.selectedCaseTypeId;
					}						
					_this.$scope.partialsLoaderService.launchConfirmDialog(MessageConstants.CLAIM_CONFIRM_MESSAGE,_this.$scope.invokeBulkCaseAction,PARAM_CONSTANTS.EMPTY,params);
					break;
				case EventConstants.LAUNCH_CASE_BULK_ACTION_ASSIGNED_TO + '_' + this.uuid:
					var callbackFn = function(callbackPayload){
					var localPayload = new Object();
					localPayload.actionType = payload.actionType;
					localPayload.caseTypeId = payload.caseTypeId;
					localPayload.caseIds = payload.caseIds;
					localPayload.userId = callbackPayload.id;
					_this.$scope.invokeBulkCaseAction(localPayload);
				};
				_this.$scope.caseLookupService.launchLookupModalWithCallback('USER','ALL',_this.$scope,callbackFn);

					break;
				case EventConstants.INVOKE_BULK_ACTION_ASSIGNED_TO + '_' + this.uuid:
					if(payload.callBackParams){
						_this.$scope.invokeBulkCaseAction(payload.callBackParams);
					}
					break;
				case EventConstants.CASE_ACTION_SUCCESS + '_' + this.uuid:
					if(payload && payload.name == "delete"){
						//refresh clm
						var pageNum = _this.$scope.config.params.additionalProperties.postData["pageNum"];
						var pageSize = _this.$scope.config.params.additionalProperties.postData["pageSize"];
						_this.$scope.getCaseList(_this.$scope.selectedCaseTypeId, 0, pageNum, pageSize, _this.$scope.caseSource, _this.$scope.customSearchValue, _this.$scope.caseSavedSearchId);
					}
					break;
				case EventConstants.LM_ROW_SELECTED + '_' + this.uuid:
					if(_this.$scope.config.params.type == LIST_MANAGEMENT_CONSTANT.CLM_TABLE){
						var caseTypeID = _this.$scope.config.params.typeId?_this.$scope.config.params.typeId:_this.$scope.selectedCaseTypeId;
						var caseInstanceId = payload;
						var casePayload = { 
									"AAObjectID": caseTypeID,
								   "AAObjectRecordID": caseInstanceId, 
						};
						_this.$scope.eventBus.fireEvent(EventConstants.AA_OBJECT_RECORD_CHANGE, casePayload);
					}
					break;
				}
              
       },
       
       defineScope : function() {
	       try{
	   		var _this = this; // Initializing controller scope to local variable for function closure. Don't re-initialize base variable such as $scope, restClient, eventBus. 
			
	   		// Not Required
			/*this.$scope.initUUID = function(uuid){
				_this.$scope.uuid = uuid;
			};*/
	   		
	   		
	   		this.$scope.getPreferences = function(){
	   			
	   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getPreferences()"));
	   			
	   			var userPreferenceInput = [];
	   			
	   			userPreferenceInput.push({"preferenceName" : PREFERENCE_CONSTANTS.CUURENT_USER_ID,"preferenceType" : "sbpmPreferences"});
	   			
	   			var data = {"userPreferenceInput" : userPreferenceInput};
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "data").replace("{1}",JSON.stringify(data)));
	   			
	   			_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url));
	   			
	   			_this.restClient.invoke(REST_URLS.GET_MULTIPLE_USER_PREFRENECES,function(response){
	   				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
	   				if(response){
	   					_this.$scope.sharedService.setMultipleUserPreferences(response);
	   				}
	   				
	   			},function(response){
	   				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
	   				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url,"source":_this.$scope.instance});
	   			},PARAM_CONSTANTS.EMPTY,data);

	   			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getPreferences()"));
	   		};
	   		
			this.$scope.executeTLMPaginationSearch=function(taskTypeId,source,searchQueryJson, isPagination, refreshGrid){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","executeTLMPaginationSearch()"));
				//this.scope.showTLMLoader(source);
				_this.$scope.lmService.updateTLMSearchQuery(taskTypeId,source,searchQueryJson);
				if(source!="tlmActions"){
					var query = jQuery.parseJSON(searchQueryJson);
					_this.$scope.lmService.tlmPaginationCache[source].pageNumber= query.pageNum;
					_this.$scope.lmService.tlmPaginationCache[source].pageSize=query.pageSize;
				}
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",source));
				if(source == TLMSourceConstants.KL_TASKTYPE){
					invokeRESTForKeyLinks(_this.$scope.restClient,_this.$scope,searchQueryJson,null,source,taskTypeId,scope.keyLinkSavedSearchId,true);
				}else{
					_this.$scope.invokeRESTForTaskList(searchQueryJson,refreshGrid,source,true, isPagination);	
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","executeTLMPaginationSearch()"));
			};
			
			/**
			 * Get case list
			 * @param caseTypeID
			 * @param $index
			 * @param pageNum
			 * @param pageSize
			 * @param origin
			 * @param customSearchValue - used for custom search only
			 * @param savedSearchID - used for saved searches only
			 */
			this.$scope.getCaseList=function(caseTypeId,$index,pageNum,pageSize,origin,customSearchValue,savedSearchID){
				var scope=_this.$scope;
				scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCaseList"));
				//Add permission check once BC and AA users are unified
				
				scope.selectedViewColumns = undefined;	
				scope.selectedIndex = $index;
				scope.selectedCaseTypeId=caseTypeId;
				var includeBusinessData = false;
		
				var jsonData = {
						 "pageSize": pageSize,
						 "pageNum": pageNum,
						 "pageCountReq":"true",
						 "includeBusinessData":includeBusinessData
				};
				var URLObj = REST_URLS.CASE_LIST_POST;
				switch(origin){
					case CLMSourceConstants.CLM_CUSTOM_SEARCH:
						//used for custom search only
						jsonData["keyword"] = customSearchValue;
						break;
					case CLMSourceConstants.KL_CASETYPE:
					case "CLM_SAVED_SEARCHES":
						var URLObj = angular.copy(REST_URLS.CASES_FOR_KEYLINK_POST);
						URLObj["url"] =  URLObj["url"] + "/" + savedSearchID;
						break;
					default: 
						var URLObj = REST_URLS.CASE_LIST_POST;
				}
				scope.getCaseInstances(jsonData,URLObj,origin);
				scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getCaseList"));
			};
			
			this.$scope.initializeGlobalPermissions = function() {
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initializeGlobalPermissions()"));
				//Need to make the REST Call to initialize Global Permissions
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_ACCESS_PRIVILEGES.url));
				_this.restClient.invoke(REST_URLS.USER_ACCESS_PRIVILEGES, function(response) {
					//RESPONSE Callback
					//Parse Permissions Object	
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.USER_ACCESS_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
					_this.$scope.permissionService.loadGlobalPermissions(response);
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.GLOBAL_PERMISSION_LOADED + '_' + _this.$scope.uuid));
					_this.eventBus.fireEvent(EventConstants.GLOBAL_PERMISSION_LOADED + '_' + _this.$scope.uuid);
					
				}, function(response) {
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.USER_ACCESS_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
					_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.USER_ACCESS_PRIVILEGES.url,"source":_this.$scope.instance});
				});
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initializeGlobalPermissions()"));
			};
			
			/**
			 * Load candybar details
			 * @param payload
			 */
			this.$scope.loadAllTypes = function(payload){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER_WITH_PARAM.replace("{0}","loadAllTypes()").replace("{1}","payload->" + JSON.stringify(payload)));
				var processTasksURL= REST_URLS.CANDYBARS_GET;
				
				var pathParam = CANDYBARTYPE_CONSTANTS.ALL_TYPES;
				switch(_this.$scope.config.params.type){
					case LIST_MANAGEMENT_CONSTANT.PLM_TABLE:
						pathParam = CANDYBARTYPE_CONSTANTS.PROCESSTYPE;
						break;
					case LIST_MANAGEMENT_CONSTANT.TLM_TABLE:
						pathParam = CANDYBARTYPE_CONSTANTS.TASKTYPE;
						break;
					case LIST_MANAGEMENT_CONSTANT.CLM_TABLE:
						pathParam = CANDYBARTYPE_CONSTANTS.CASETYPE;
						break;
					case "inbox":
						return;
				}
				var parameters = [];
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", processTasksURL.url));
				_this.restClient.invoke(processTasksURL, function(response) {
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", processTasksURL.url).replace("{1}", JSON.stringify(response)));
					if(response.message && response.message!=""){
						_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":response.message,"source":_this.$scope.instance} );
					}
						_this.$scope.processTasksData=[];
						_this.$scope.tasksData = [];
						_this.$scope.caseData = [];
					
					if(jQuery.isEmptyObject(response) || (response.processTypeCandybars == undefined && response.taskTypeCandybars == undefined && response.caseTypeCandybars == undefined)){
						_this.$scope.processTasksData=[];
						_this.$scope.tasksData = [];
						_this.$scope.caseData = [];
						//jQuery("#whnLoadMore").addClass("ng-hide");
						_this.$scope.showWorkStreamLoadMore = false;
					}
					if(Object.prototype.toString.call(_this.$scope.processTasksData) != "[object Object]"){
						_this.$scope.processTasksData = {}; //Key to Object Map
						_this.$scope.processNameToKeyMap = {};
						_this.$scope.cbKey = "A";
					}

					if(_this.$scope.tasksData == undefined){
						_this.$scope.tasksData = [];
					}
					if(_this.$scope.caseData == undefined){
						_this.$scope.caseData = [];
					}
					
					var candybarCount = 0;
					if(response.processTypeCandybars != undefined){
						var processTypeCandybars = response.processTypeCandybars;
						for(var i=0;i<processTypeCandybars.length;i++,candybarCount++){
							
							_this.$scope.processTasksData[_this.$scope.cbKey]= processTypeCandybars[i].candybarType;
							_this.$scope.processTasksData[_this.$scope.cbKey].pinned = processTypeCandybars[i].pinned;

							_this.$scope.processNameToKeyMap[processTypeCandybars[i].candybarType.processKey]= _this.$scope.cbKey;
							_this.$scope.generateKeyForProcessCBs();

						}
					}
					if(response.taskTypeCandybars != undefined){
						var taskTypeCandybars = response.taskTypeCandybars;
						for(var i=0;i<taskTypeCandybars.length;i++,candybarCount++){
							_this.$scope.tasksData[_this.$scope.tasksData.length] = taskTypeCandybars[i].candybarType;
							_this.$scope.tasksData[_this.$scope.tasksData.length - 1].pinned = taskTypeCandybars[i].pinned;
						}
					}
					
					if(response.caseTypeCandybars != undefined){
						var caseTypeCandybars = response.caseTypeCandybars;
						for(var i=0;i<caseTypeCandybars.length;i++,candybarCount++){
							_this.$scope.caseData[_this.$scope.caseData.length] = caseTypeCandybars[i].candybarType;
							_this.$scope.caseData[_this.$scope.caseData.length - 1].pinned = caseTypeCandybars[i].pinned;
						}
					}
					var whnLoadedPageCount = candybarCount;
					var parsedWhnPageSize = parseInt(_this.$scope.whnPageSize);
					var displayedWHNDataCount = (parsedWhnPageSize * _this.$scope.whnPageNumber)-parsedWhnPageSize + whnLoadedPageCount;
					if(candybarCount ==0 || response.hasMoreItems == "false"){
						_this.$scope.showWorkStreamLoadMore = false;
					}else if(response.hasMoreItems == "true"){
						_this.$scope.showWorkStreamLoadMore = true;
					}else {
						_this.$scope.showWorkStreamLoadMore = false;
					}
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "showWorkStreamLoadMore").replace("{1}",_this.$scope.showWorkStreamLoadMore));
					_this.$scope.showPLMKeylinks=new Array();
					for(var key in _this.$scope.processTasksData){
						if(_this.$scope.processTasksData.hasOwnProperty(key)){
							_this.$scope.showPLMKeylinks[key]=false;
						}
					}
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "param type").replace("{1}",_this.$scope.config.params.type));
					if(_this.$scope.config.params.type == "plm"){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.PLM_COLUMN_CONFIGURED + '_' + _this.$scope.uuid).replace("{1}",JSON.stringify(payload)));
						_this.eventBus.fireEvent(EventConstants.PLM_COLUMN_CONFIGURED + '_' + _this.$scope.uuid, payload);
					}else{
						_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.TLM_COLUMN_CONFIGURED + '_' + _this.$scope.uuid).replace("{1}",JSON.stringify(payload)));
						_this.eventBus.fireEvent(EventConstants.TLM_COLUMN_CONFIGURED + '_' + _this.$scope.uuid, payload);
					}
						
				}, function(response) {
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", processTasksURL.url).replace("{1}", JSON.stringify(response)));
					_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + processTasksURL.url,"source":_this.$scope.instance});
					//_this.$scope.hideWHNLoader();
				},parameters,"","",pathParam);
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","loadAllTypes()"));
			};
			
			this.$scope.generateKeyForProcessCBs = function(){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","generateKeyForProcessCBs"));
				var lastToken = _this.$scope.cbKey.substr(_this.$scope.cbKey.length -1 );
				
				if(lastToken == "Z")
					var nextToken = "A";
				else
					var nextToken = String.fromCharCode(lastToken.charCodeAt(0) + 1);
				
				if(nextToken == "A")
					_this.$scope.cbKey = _this.$scope.cbKey + nextToken;
				else
					_this.$scope.cbKey = _this.$scope.cbKey.substring(0, _this.$scope.cbKey.length - 1) + nextToken;
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","generateKeyForProcessCBs"));
			};
			
			this.$scope.validateConfig = function(config){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskSelected").replace("{1}",_this.$scope.config.taskSelected));
				if(_this.$scope.config.taskSelected && _this.$scope.config.taskSelected != ""){
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "type").replace("{1}",_this.$scope.config.params.type));
					switch(_this.$scope.config.params.type){
					case LIST_MANAGEMENT_CONSTANT.PLM_TABLE:
						_this.$scope.config.params.typeId = _this.$scope.config.processNamesToIdMap[_this.$scope.config.taskSelected];
						break;
					case LIST_MANAGEMENT_CONSTANT.TLM_TABLE:
						_this.$scope.config.params.typeId = _this.$scope.config.taskLabelToIdMap[_this.$scope.config.taskSelected];
						_this.$scope.config.params.typeName = _this.$scope.config.taskNameToIdMap[_this.$scope.config.taskSelected];
						break;
					case LIST_MANAGEMENT_CONSTANT.CLM_TABLE:
						_this.$scope.config.params.typeId = _this.$scope.config.caseNamesToIdMap[_this.$scope.config.taskSelected];
						_this.$scope.config.params.typeName = _this.$scope.config.taskSelected;
						break;
					default:
						_this.$scope.config.params.typeId = _this.$scope.config.params.aliasForTaskSelected; 
						break;
					}
				}
					
				if(!isEmptyObject(config) || !isEmptyObject(config.params)){
					if(!config.params.type  || !config.params.typeId ||isEmptyValue(config.params.type) || isEmptyValue(config.params.typeId)){
						_this.$scope.isConfigEmpty = true;
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isConfigEmpty").replace("{1}",_this.$scope.isConfigEmpty));
						return false;
					}
					if(config.params.type == LIST_MANAGEMENT_CONSTANT.TLM_TABLE){
						_this.$scope.config.params["dataURL"] = {
								"url":"/rest/bc/taskList",
								 "method" : "POST",
								 "serverType":"TASK_ENGINE"
						};
						_this.$scope.config.params["pagination"] = true;
						//if(!config.title){
							_this.$scope.config.params.title = (_this.$scope.config.aliasForTaskSelected != undefined && _this.$scope.config.aliasForTaskSelected != "") ? _this.$scope.config.aliasForTaskSelected : _this.$scope.config.params.typeName;
						//}
						if(!config.params.additionalProperties){
							_this.$scope.config.params.additionalProperties = new Object(); 
						}
						if(_this.$scope.config.params.defaultSearch){
							_this.$scope.config.params.additionalProperties.postData = new Object();
							_this.$scope.config.params.additionalProperties.postData["pageSize"] = 10;
							_this.$scope.config.params.additionalProperties.postData["pageNum"] = 1;
							_this.$scope.config.params.additionalProperties.postData["pageCountReq"] = "true";
							var businessDataFields = _this.$scope.sharedService.getTLMBusinessDataFieldsPerTaskType(_this.$scope.config.params.typeId);
							_this.$scope.config.params.additionalProperties.postData["includeBusinessData"] = 
									(_this.$scope.utilService.isDefined(businessDataFields) && businessDataFields.length >0  ? true : false);
							var searchTerms =[
   						                    {"termName":_this.$scope.config.params.defaultSearch.searchTerms.termName,"operator":"=","termValue":_this.$scope.config.params.defaultSearch.searchTerms.termValue},
	        				                {"termName":"taskTypeID","operator":"=","termValue":""}];
							if (!_this.$scope.config.params.showCompletedTaskInKeywordSearch) {
								searchTerms.push({
									"termName" : "status",
									"operator" : "<>",
									"termValue" : "Completed"
								});
							}
							_this.$scope.config.params.additionalProperties.postData["searchTerms"] = searchTerms;
						}else if(!config.params.additionalProperties.postData){
							_this.$scope.config.params.additionalProperties.postData = new Object();
							_this.$scope.config.params.additionalProperties.postData["pageSize"] = 10;
							_this.$scope.config.params.additionalProperties.postData["pageNum"] = 1;
							_this.$scope.config.params.additionalProperties.postData["pageCountReq"] = "true";
							var businessDataFields = _this.$scope.sharedService.getTLMBusinessDataFieldsPerTaskType(_this.$scope.config.params.typeId);
							
							_this.$scope.config.params.additionalProperties.postData["includeBusinessData"] = (_this.$scope.utilService.isDefined(businessDataFields) && businessDataFields.length >0  ? true : false);
							var searchTerms =[
	          				                {"termName":"parentTaskID","operator":"is null"},
	        				                {"termName":"taskTypeID","operator":"=","termValue":""},
	        				                {"termName":"status","operator":"<>","termValue":"Completed"}]; 
							_this.$scope.config.params.additionalProperties.postData["searchTerms"] = searchTerms;
						}
						_this.$scope.config.params.additionalProperties.postData["searchInbox"] = _this.$scope.utilService.isTrue(config.params.showOnlyMyTask);
						_this.$scope.isConfigEmpty = false;
						return true;
					}else if(config.params.type == LIST_MANAGEMENT_CONSTANT.PLM_TABLE){
						// PLM Implementation
						_this.$scope.config.params["showLMHeader"]=false;
						_this.$scope.isConfigEmpty = false;
						return true;
					}else if(config.params.type == LIST_MANAGEMENT_CONSTANT.CLM_TABLE){
						// CLM Implementation
						_this.$scope.config.params.title = _this.$scope.config.aliasForTaskSelected? _this.$scope.config.aliasForTaskSelected : _this.$scope.config.params.typeName;
						_this.$scope.config.params["showLMHeader"]=false;
						_this.$scope.isConfigEmpty = false;
						_this.$scope.config.params["dataURL"] = angular.copy(REST_URLS.CASE_LIST_POST);
						var casePostData = {
								 "pageSize":10,
								 "pageNum":1,
								 "pageCountReq":"true",
								 "includeBusinessData":false
						}; 
						_this.$scope.config.params.additionalProperties.postData = casePostData;
						return true;
					}
					else if(config.params.type == "inbox"){
						_this.$scope.isConfigEmpty = false;
						return true;
					}
					else{ // default 
						return false;
					}
				}else{
					_this.$scope.isConfigEmpty = true;
					return false;
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}",LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG));
			};
			
			this.$scope.getTableData = function(params, source, refreshGrid){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTableData()"));
				if(params.type == "tlm" && params.additionalProperties.postData.searchTerms[1].termValue != params.typeId){
					params.additionalProperties.postData.searchTerms[1].termValue = params.typeId;
				}
				switch(params.type){
					case LIST_MANAGEMENT_CONSTANT.TLM_TABLE:
					case LIST_MANAGEMENT_CONSTANT.INBOX:	
						var businessDataFields = _this.$scope.sharedService.getTLMBusinessDataFieldsPerTaskType(params.typeId);
						params.additionalProperties.postData.includeBusinessData = (businessDataFields && businessDataFields.length >0) ? true : false;
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "businessDataFields").replace("{1}",JSON.stringify(businessDataFields)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "postData").replace("{1}",JSON.stringify(params.additionalProperties.postData)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", params.dataURL.url));
						if(!params.additionalProperties.postData.taskTypeId)
							{
							params.additionalProperties.postData.taskTypeId = params.typeId;
							}
						
						/**********************************CUSTOM CODE***************************************************************/		
						// We always want to implement ascending sort for tlm on task ID
						params.additionalProperties.postData.sortField = "taskID";
						params.additionalProperties.postData.sortAscending = "true";
							
						/**********************************END CUSTOM CODE***************************************************************/
						
						
						
						_this.restClient.invoke(params.dataURL,function(response,status,config,headers,scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",params.dataURL.url).replace("{1}", JSON.stringify(response)));
							if(response){
								if(!response.tasks)
									response.tasks = [];
								_this.$scope.updateTLMTable(response,params, refreshGrid);
							}
						},function(response,status,config,headers,scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", params.dataURL.url).replace("{1}", JSON.stringify(response)));
							_this.eventBus.fireEvent("ERROR","unable to invoke REST to " + params.dataURL.url)
						},"",params.additionalProperties.postData,"",params.pathParam);
						break;
					case LIST_MANAGEMENT_CONSTANT.CLM_TABLE:
						switch(source){
						case CLMSourceConstants.KL_CASETYPE:
							_this.$scope.getCaseList(params.typeId, 0, params.additionalProperties.postData["pageNum"], params.additionalProperties.postData["pageSize"], source, null, _this.$scope.caseSavedSearchId);
							break;
						case CLMSourceConstants.CLM_CUSTOM_SEARCH:
							_this.$scope.getCaseList(params.typeId, 0, params.additionalProperties.postData["pageNum"], params.additionalProperties.postData["pageSize"], source, _this.$scope.customSearchValue, null);
							break;
						default: 
							_this.$scope.getCaseList(params.typeId, 0, params.additionalProperties.postData["pageNum"], params.additionalProperties.postData["pageSize"], source, null, null);
						}						
						break;
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTableData()"));
			};
			
			this.$scope.updateTLMTable = function(response, containsChildren, refreshGrid){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateTLMTable()"));
				var taskGridRows = [];
				if(response.tasks){
					var taskList=response.tasks;
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "containsChildren").replace("{1}",JSON.stringify(containsChildren)));
					if(containsChildren == true){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.REFRESH_TLM+"_"+_this.$scope.uuid).replace("{1}",JSON.stringify(taskList)));
							_this.eventBus.fireEvent(EventConstants.REFRESH_TLM+"_"+_this.$scope.uuid,taskList);
						return;
					}else{
						for(var i in taskList){
							if(taskList.hasOwnProperty(i)){
								var row = {};
								row=setLMTaskDataForTreeGrid(row,taskList[i],_this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CUURENT_USER_ID),"", _this.$scope);
								row.showChildren=false;
								row._collapsed = true;
								row.indent=0;
								taskGridRows.push(row);
								taskList[i].priority = getPriorityName(taskList[i].priority);
							}
						}
						_this.$scope.originalTaskList = response.tasks;
					}
				}
						
				_this.$scope.taskGridKeylinkRows = JSON.stringify(taskGridRows);
				_this.$scope.originalGridRows = taskGridRows;
				_this.$scope.selectedTaskTypeId = _this.$scope.config.params.typeId;
				_this.$scope.totalRecords = response.totalRecords;
				var source = TLMSourceConstants.TLM_TASKTYPE;
				if(_this.$scope.config.params.type == "inbox"){
					source = TLMSourceConstants.TLM_INBOX;
				}
				
				if(_this.$scope.utilService.isEmpty(_this.$scope.lmService.tlmPaginationCache[source])){
					_this.$scope.lmService.initTLMPaginationForSource(source)
				}
				if(source != LIST_MANAGEMENT_CONSTANT.TLM_INBOX && source != LIST_MANAGEMENT_CONSTANT.INBOX){	//SBP-2903 - cache update for inbox is taken care seperately (getTaskListForInbox)
					_this.$scope.lmService.setTLMPaginationCache(source,
							_this.$scope.config.params.additionalProperties.postData.pageNum,
							_this.$scope.config.params.additionalProperties.postData.pageSize);
				}
				_this.$scope.lmService.addCachedGridRows(source,taskGridRows, _this.$scope.config.params.typeId);
				
				if(refreshGrid){
					var taskTypeId = _this.$scope.config.params.typeId;
					var paginationData = {
						"totalRecords" : response.totalRecords,
						"pageSize" : _this.$scope.config.params.additionalProperties.postData.pageSize,
						"pageNum" : _this.$scope.config.params.additionalProperties.postData.pageNum
					};
					refreshGrid(taskTypeId, source, taskGridRows, paginationData,_this.$scope);
				} else {					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.REFRESH_TLM+"_"+_this.$scope.uuid).replace("{1}",JSON.stringify(taskGridRows)));
					_this.eventBus.fireEvent(EventConstants.REFRESH_TLM+"_"+_this.$scope.uuid,taskGridRows);
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateTLMTable()"));
			};
			
			this.$scope.togglePLMCB = function(pKey,index,type,pageNo,pageSize,uuid){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","togglePLMCB()"));
				scope.togglePLMKeylinks(index);
				scope. selectedPLMBadges[index] = PLM_INSTANCE_STATUS_CONSTATNTS.DEFAULT;
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "showPLMKeylinks").replace("{1}",scope.showPLMKeylinks[index]));
				if(scope.showPLMKeylinks[index]){
				    scope.processService.initPlmPaginationCache(pKey,uuid,pageNo,pageSize);
					scope.getProcessModelKeyLinks(pKey);
					scope.getProcessInstances(pKey,index,type,pageNo,pageSize,uuid);
					
					scope.tlmService.setCBOpened(PLMSourceConstants.PLM_PROCESSTYPE, uuid);
				}else{
					scope.tlmService.setCBClosed(PLMSourceConstants.PLM_PROCESSTYPE, uuid);
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","togglePLMCB()"));
			};
			
			
			this.$scope.getProcessInstances = function(processKey, $index, type, pageNo, pageSize, uuid) {
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getProcessInstances()"));
			    _this.$scope.selectedProcessKey = processKey;
			   _this.$scope.selectedPLMIndex = $index;
			    _this.$scope.pageNumPLM = pageNo;
			    _this.$scope.pageSizePLM = pageSize;
			    _this.$scope.selectedPLMType = type;
			    //_this.$scope.selectedBadges[$index] = type;
			    _this.$scope.selectedPLMCB = uuid;
			    _this.$scope.source = PLMSourceConstants.PLM_PROCESSTYPE;
			    var successFunc = function(responseText) {
			    	
			    	_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.PROCESS_INSTANCE_LIST_GET.url).replace("{1}", JSON.stringify(responseText)));
			        var processInstances = responseText.processBadges.instances;
			        _this.$scope.totalProcessInstancesCount = responseText.processInstanceCount.instancesCount;
			        var detailsPortletAlias = "wmp" + responseText.detailsPortletAlias;
			        var processInstance = processInstances[0];
			        _this.$scope.config.params.modelVersion=processInstance.modelVersion;
			        _this.$scope.config.params.pKey=processInstance.processKey;
			        _this.$scope.config.params.deployVersion=processInstance.deployVersion;
			        for (var i = 0; i < processInstances.length; i++) {
			            var processInstance = processInstances[i];
			            var lastDate = new Date(processInstance.lastTime);
			            processInstance._collapsed = true;
			            processInstance.processKey =  _this.$scope.selectedProcessKey;
			            processInstance.lastTime = jQuery.format.date(lastDate, "dd MMM yyyy H:mm:ss");
			            processInstance.processdetail = "/webm.apps.mon.biz.process.instance.detail?" + detailsPortletAlias + ".modelId=" +  _this.$scope.selectedProcessKey 
				    + '&' + detailsPortletAlias + ".instanceId=" + processInstance.instanceId;
			        }
			        _this.$scope.plmGridRows = JSON.stringify(processInstances);
			        
			        _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "plmGridRows").replace("{1}",JSON.stringify(_this.$scope.plmGridRows)));
			        if (typeof _this.$scope.lmService != "undefined") {
			        	 _this.$scope.lmService.addCachedGridRows(PLMSourceConstants.PLM_PROCESSTYPE, processInstances, uuid);
			        }
					_this.$scope.processService.clearPLMSearchQuery(_this.$scope.selectedPLMCB);
			        
			        _this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.PLM_LOADED+"_"+uuid).replace("{1}",JSON.stringify(_this.$scope.plmGridRows)));
			        var payload = {"pageNumPLM": _this.$scope.pageNumPLM, "pageSizePLM": _this.$scope.pageSizePLM, "totalProcessInstancesCount":_this.$scope.totalProcessInstancesCount};
			        _this.eventBus.fireEvent(EventConstants.PLM_LOADED+"_"+uuid, _this.$scope.plmGridRows,payload);
			    };
			    var errorCallback = function(response, status, headers, config, $scope) {
			    	_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.PROCESS_INSTANCE_LIST_GET.url).replace("{1}", JSON.stringify(response)));
			        _this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":response,"source":_this.$scope.instance});
			    };
			    var parameters = [];
			    var status = "";
			    var badgeType = _this.$scope.badgeType;
			    _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "badgeType").replace("{1}",badgeType));
			    if (badgeType != undefined && badgeType != "") {
			        if (badgeType == TYPE_FAILED) {
			            status = STATUS_FAILED;
			            //_this.$scope.selectedPLMBadges[$index] = PLM_INSTANCE_STATUS_CONSTATNTS.FAILED;
			        } else if (badgeType == TYPE_COMPLETED) {
			            status = STATUS_COMPLETED + "," + STATUS_CANCELLED +","+ PROCESS_STATUS_CONSTANTS.STAT_DBO_COMPLETED;
			          // _this.$scope.selectedPLMBadges[$index] = PLM_INSTANCE_STATUS_CONSTATNTS.COMPLETED;
			        } else if (badgeType == TYPE_STARTED) {
			            status = STATUS_STARTED +","+ PROCESS_STATUS_CONSTANTS.STAT_DBO_RUNNING;
			            //_this.$scope.selectedPLMBadges[$index] = PLM_INSTANCE_STATUS_CONSTATNTS.RUNNING;
			        } else if (badgeType == TYPE_OTHERS) {
			            status = PROCESS_STATUS_CONSTANTS.STAT_SUSPENDED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_WAITING + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_CACHED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_EXPIRED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_MESSAGE + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_USERDATA + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_RETRIES_EXC + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_UNSATISFIED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_INTERRUPTED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_CANCELLED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_RESUMED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_ACTIVATED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_REQUEUED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_REVISED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_REASSIGNED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_RESUBMITTED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_REJECTED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_INDOUBT + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_RETRIED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_ACTIVITY + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_QUEUED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_ACCEPTED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_BROKER + "," + 
			            		 PROCESS_STATUS_CONSTANTS.STAT_4XRESUBMITTED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_FAILED_ESCALATED + "," +  
			            		 PROCESS_STATUS_CONSTANTS.STAT_DBO_NEEDS_ATTENTION + "," +
			            		 PROCESS_STATUS_CONSTANTS.STAT_DBO_CANCELLED + "," +
			            		 PROCESS_STATUS_CONSTANTS.STAT_DBO_TERMINATED + "," +
			            		 PROCESS_STATUS_CONSTANTS.STAT_DBO_INTERRUPTED + "," +
			            		 PROCESS_STATUS_CONSTANTS.STAT_DBO_SUSPENDED;
			           // _this.$scope.selectedPLMBadges[$index] = PLM_INSTANCE_STATUS_CONSTATNTS.OTHERS;
			        } else if (badgeType == -1) {
			            status = "";
			           // _this.$scope.selectedPLMBadges[$index] = PLM_INSTANCE_STATUS_CONSTATNTS.ALL;
			        }
			    }

			    var hasReferenceProcess = false;
			    if(_this.$scope.processTasksData && _this.$scope.processNameToKeyMap 
			    		&&  _this.$scope.processNameToKeyMap[processKey] 
			    		&& _this.$scope.processTasksData[ _this.$scope.processNameToKeyMap[processKey]]
			    		&& _this.$scope.processTasksData[ _this.$scope.processNameToKeyMap[processKey]].hasReferenceProcess){
			    	hasReferenceProcess = _this.$scope.processTasksData[ _this.$scope.processNameToKeyMap[processKey]].hasReferenceProcess
			    }
			    var postData = {
			        "processKey": processKey,
			        "pageNumber": pageNo,
			        "pageSize": pageSize,
			        "hasReferenceProcess":hasReferenceProcess,
			        "status": status
			    };
			    
			    _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "postData").replace("{1}",JSON.stringify(postData)));

			    _this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.PROCESS_INSTANCE_LIST_GET.url));
			    _this.restClient.invoke(REST_URLS.PROCESS_INSTANCE_LIST_GET,
			        successFunc, errorCallback, parameters, postData,  _this.$scope);

			};
			
			this.$scope.showPLMColumnsMultiSelect=function(processKey){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "showPLMColumnsMultiSelect()"));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.SHOW_PLM_COLUMN_CONFIG).replace("{1}",JSON.stringify(processKey)));
				_this.eventBus.fireEvent(EventConstants.SHOW_PLM_COLUMN_CONFIG,processKey,_this.$scope);
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","showPLMColumnsMultiSelect()"));
			};
			
			this.$scope.showTLMColumnsMultiSelect=function(taskTypeId, source){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","showTLMColumnsMultiSelect()"));
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "selectedColumns").replace("{1}",JSON.stringify(_this.$scope.config.params.selectedColumns)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "nonSelectedColumns").replace("{1}",JSON.stringify(_this.$scope.config.params.nonSelectedColumns)));
				
				if(_this.$scope.config.params.selectedColumns == 0 && _this.$scope.config.params.nonSelectedColumns == 0){
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.SHOW_LM_COLUMN_CONFIG + '_' + _this.$scope.uuid).replace("{1}",JSON.stringify(taskTypeId)));
					_this.$scope.eventBus.fireEvent(EventConstants.SHOW_LM_COLUMN_CONFIG + '_' + _this.$scope.uuid,taskTypeId,_this.$scope);
				}else{
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.LOAD_ILM_VIEW_CONFIG_COLUMNS + '_' + _this.$scope.uuid));
					_this.$scope.eventBus.fireEvent(EventConstants.LOAD_ILM_VIEW_CONFIG_COLUMNS + '_' + _this.$scope.uuid);					
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","showTLMColumnsMultiSelect()"));
			};

			
			this.$scope.initColumnConfig = function(){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initColumnConfig()"));
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "type").replace("{1}",JSON.stringify(_this.$scope.config.params.type)));
				if(_this.$scope.config.params.type == "plm"){
					initPLMColumnConfig();
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initColumnConfig()"));
			};
			
			this.$scope.initPLMColumnConfig = function(){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initPLMColumnConfig()"));
				
				var userPreferenceInput = [];
				userPreferenceInput.push({"preferenceName" : PREFERENCE_CONSTANTS.PROCESS_LIST_MANAGEMENT_DEFAULT_COLUMNS,"preferenceType":"sbpmPreferences"});
				userPreferenceInput.push({"preferenceName" : PREFERENCE_CONSTANTS.LIST_MANAGEMENT_MAX_COLUMNS,"preferenceType":"sbpmPreferences"});
				userPreferenceInput.push({"preferenceName" : PREFERENCE_CONSTANTS.DISABLE_PEOPLE_PICKER_CLASSIC_VIEW,"preferenceType" : "sbpmPreferences"});
				userPreferenceInput.push({"preferenceName" : PREFERENCE_CONSTANTS.PEOPLE_PICKER_PAGESIZE,"preferenceType":"sbpmPreferences"});

				var data = {"userPreferenceInput" : userPreferenceInput};
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "data").replace("{1}",JSON.stringify(data)));
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url));
				this.restClient
				.invoke(
						REST_URLS.GET_MULTIPLE_USER_PREFRENECES,
						function(response) {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
							_this.$scope.sharedService.setMultipleUserPreferences(response,true);
							
														
							var payload = {};
							payload['type'] = "plm";
							payload['pKey'] = _this.$scope.config.params.typeId;
							payload['uuid'] = _this.$scope.uuid;
							//_this.eventBus.fireEvent(EventConstants.PLM_COLUMN_CONFIGURED + '_' + _this.$scope.uuid, payload);
							_this.eventBus.fireEvent(EventConstants.LOAD_ALL_TYPES_LM +'_'+ _this.$scope.uuid, payload);
							
							
						},
						function(response, status, headers, config,
								$scope) {
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
							_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.ALL_USER_PREFERENCES.url,"source":_this.$scope.instance});
						},null, data, _this.$scope);
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initPLMColumnConfig()"));
			};
			
			/**
			 * Configure CLM columns
			 */
			this.$scope.initCLMColumnConfig = function(){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initCLMColumnConfig()"));
				var userPreferenceInput = [];
				userPreferenceInput.push({"preferenceName" : "clmDefaultViewColumns","preferenceType" : "sbpmPreferences"});
				userPreferenceInput.push({"preferenceName" : PREFERENCE_CONSTANTS.LIST_MANAGEMENT_MAX_COLUMNS,"preferenceType" : PREFERENCE_CONSTANTS.SBP_COMMON_PREFERENCES});
				userPreferenceInput.push({"preferenceName" : "SideBarIcons","preferenceType" : PREFERENCE_CONSTANTS.SBP_COMMON_PREFERENCES});
				var data = {"userPreferenceInput" : userPreferenceInput};
				_this.$scope.restClient.invoke(REST_URLS.GET_MULTIPLE_USER_PREFRENECES,function(response) {
					_this.$scope.sharedService.setMultipleUserPreferences(response);
					_this.$scope.sharedService.initLocalPreferenceObject();
					if(response.clmDefaultViewColumns && response.clmDefaultViewColumns.length>0 && response.clmDefaultViewColumns[0]){
						var caseDefaultViewColumns = JSON.parse(response.clmDefaultViewColumns);
					}
					for(var caseTypeId in caseDefaultViewColumns){
						if(caseDefaultViewColumns.hasOwnProperty(caseTypeId)){
							_this.$scope.caseService.setCLMSelectedColumns(caseTypeId,caseDefaultViewColumns[caseTypeId]);
						}
					}
					_this.$scope.config.params.selectedColumns = _this.$scope.caseService.getCLMSelectedColumns(_this.$scope.config.params.typeId);
					if(_this.$scope.config.params.selectedColumns==null){
						_this.$scope.config.params.selectedColumns = _this.$scope.caseService.getDefaultViewColumns();	
					}
					_this.$scope.caseService.setColumnConfigForCase(true);
					var payload = {};
					_this.$scope.eventBus.fireEvent(EventConstants.LOAD_CASE_INSTANCES +'_'+_this.$scope.uuid, payload,CLMSourceConstants.CLM_CASETYPE);
				},function(response, status, headers, config,	$scope) {
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
				},null, data, _this.$scope);
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initCLMColumnConfig()"));
			};
			
			this.$scope.initListManagementColumnConfig = function(taskList){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initListManagementColumnConfig()"));
				
				var preferenceNameList = ["taskTypeDefaultId","tlmBusinessDataColumns","columnSettings","tlmSelectedColumns","peoplePickerClassicView","peoplePickerPageSize"];
				var _taskList = taskList; 
				var initListManagementSucessCallback = function(response){ // To-Do Remove all local preferences and update it in Shared Service
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", "initListManagementSucessCallback").replace("{1}", JSON.stringify(response)));
					if(response){
						_this.$scope.sharedService.setMultipleUserPreferences(response);
						_this.$scope.sharedService.initLocalPreferenceObject(); // To- Do setMultiple User Preference has to update the cache by itself.

						//_this.$scope.tlmDefaultViewColumns = response.tlmDefaultViewColumns;
						_this.$scope.tlmDefaultColumnValue = response.taskTypeDefaultId[0];
					}else{
						// To-Do Replace with SharedService preferences
						_this.$scope.tlmDefaultColumnValue = _this.$scope.sharedService.userPreferences.taskTypeDefaultId;
					}
					
					
					var payload = {};
					if(_this.$scope.config.params.type == LIST_MANAGEMENT_CONSTANT.TLM_TABLE){
						payload['type'] = _this.$scope.config.params.type;
						payload['typeId'] = _this.$scope.config.params.typeId;
						payload['uuid'] = _this.$scope.uuid;
					}else if(_this.$scope.utilService.isDefined(_taskList)){
						_taskList['typeId'] = _this.$scope.config.params.typeId;
						_taskList['type'] = _this.$scope.config.params.type;
					}
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "type").replace("{1}",JSON.stringify(_this.$scope.config.params.type)));
					if(_this.$scope.config.params.type != LIST_MANAGEMENT_CONSTANT.INBOX){
						 _this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.LOAD_ALL_TYPES_LM +'_'+_this.$scope.uuid).replace("{1}",JSON.stringify(payload)));
						_this.eventBus.fireEvent(EventConstants.LOAD_ALL_TYPES_LM +'_'+_this.$scope.uuid, payload);
					}else if(_this.$scope.utilService.isDefined(_taskList)){
						if(_this.$scope.config.params.type != "inbox"){
							_this.$scope.sharedService.getBusinessDataColumns(_this.$scope.config.params.typeId);
						}else{
							_this.$scope.sharedService.populateTLMNotSelectedColumnForTaskType(_this.$scope.config.params.typeId);
						}
						_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.TLM_COLUMN_CONFIGURED + '_' + _this.$scope.uuid).replace("{1}",JSON.stringify(_taskList)));
						_this.eventBus.fireEvent(EventConstants.TLM_COLUMN_CONFIGURED + '_' + _this.$scope.uuid, _taskList);
					}
				}
				
				if(_this.$scope.sharedService.checkIsPreferenceLoaded(preferenceNameList)){ // If available in cache
					initListManagementSucessCallback();
				}else{ // Get in from backend if there is no cache, this happens when it hit via direct URL.
					var userPreferenceInput = [];
					
					userPreferenceInput.push({"preferenceName" : "taskTypeDefaultId","preferenceType" : "sbpmPreferences"});
					userPreferenceInput.push({"preferenceName" : "tlmBusinessDataColumns","preferenceType" : "sbpmPreferences"});
					userPreferenceInput.push({"preferenceName" : "tlmSelectedColumns","preferenceType" : "taskSbpUserPreferences"});
					userPreferenceInput.push({"preferenceName" : "columnSettings","preferenceType" : "sbpmPreferences"});
					userPreferenceInput.push({"preferenceName" : "peoplePickerClassicView","preferenceType" : "sbpmPreferences"});
					userPreferenceInput.push({"preferenceName" : "peoplePickerPageSize","preferenceType" : "sbpmPreferences"});
					
					var data = {"userPreferenceInput" : userPreferenceInput};
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url));
					this.restClient.invoke(REST_URLS.GET_MULTIPLE_USER_PREFRENECES,function(response) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
						initListManagementSucessCallback(response);		
					},function(response, status, headers, config,	$scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
						_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message": MessageConstants.RESTCALL_ERROR  + REST_URLS.ALL_USER_PREFERENCES.url,"source":_this.$scope.instance});
					},null, data, _this.$scope);
				}
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initListManagementColumnConfig()"));
			};
			
			this.$scope.getAllBusinessDataColumns = function() {
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getAllBusinessDataColumns()"));
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getAllBusinessDataColumns()"));
				return _this.$scope.lmService.getAllBusinessDataColumns();
			};
			
			this.$scope.getSavedSearchesPerTask =function(taskTypeId,callback,uuid,source, taskTypeName, element){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getSavedSearchesPerTask()"));
				
				if(!element){
					element = jQuery("#savedSearch-selection-" + _this.$scope.uuid);
				}
				if(!taskTypeName)
					taskTypeName = _this.$scope.config.params.typeName;
				
				//SBP-956 New custom search created on Custom Inbox should not get displayed on TLM
				var requestFrom = taskTypeName;

				if(source && source != TLMSourceConstants.TLM_INBOX){
					requestFrom = requestFrom+"_TLM";
				}
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "requestFrom").replace("{1}",JSON.stringify(requestFrom)));
				
				if(requestFrom && requestFrom !=""){
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_SAVED_SEARCH.url));
					_this.restClient.invoke(REST_URLS.GET_SAVED_SEARCH,function(response,status,headers,config,$scope){
						
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
						_this.$scope.config.savedSearches =  [];
						
						if(response && response.savedSearchInput){
							_this.$scope.config.savedSearches = response.savedSearchInput;
						}
						
						if(callback != undefined){
							callback(response,uuid,source,taskTypeId, element);
						}else if(callback == ""){
							return reponse;
						}
					},function(response,status,headers,config,$scope){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.GET_SAVED_SEARCH.url,"source":_this.$scope.instance});
					},"","",_this.$scope,requestFrom);
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getSavedSearchesPerTask()"));
			};
			
			this.$scope.executeTLMSearch=function(taskTypeId,isCustomSearch,source,pageNum,pageSize, element){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","executeTLMSearch()"));
				
				var taskTypeIdSource = taskTypeId;
				/*if(taskTypeId == "KL"){
					taskTypeId = jQuery("#keyLinksTLM").attr("klTaskTypeId");
				}*/
				
				if(!isCustomSearch){
					var searchValue =element.find("#search-criteria-"+taskTypeIdSource+"-"+source).closest(".lm-container").find(".search-text-lm").val();
					if(!searchValue || searchValue.trim().length <=0){
						_this.$scope.getTaskList(taskTypeId,'0','1','10',source);
						return;
					}
				}
				var searchQuery ={};
				var pageSize = _this.$scope.lmService.tlmPaginationCache[source].pageSize;
				_this.$scope.lmService.tlmPaginationCache[source].pageNumber = 1;
				
				_this.$scope.config.params.additionalProperties.postData.pageNum = _this.$scope.lmService.tlmPaginationCache[source].pageNumber;
				_this.$scope.config.params.additionalProperties.postData.pageSize = _this.$scope.lmService.tlmPaginationCache[source].pageSize;
				
				//scope.showTLMLoader(source);
				searchQuery["pageSize"]=pageSize;
				searchQuery["pageNum"]=1;
				searchQuery["pageCountReq"]="true";
				
				var includeBusinessData = false;
				var businessDataFields = _this.$scope.sharedService.getTLMBusinessDataFieldsPerTaskType(taskTypeId);
				if(businessDataFields && businessDataFields.length>0){
					includeBusinessData=true;
				}
				searchQuery["includeBusinessData"]=includeBusinessData;
				
				if(_this.$scope.utilService.isTrue(_this.$scope.config.params.showOnlyMyTask)){
					searchQuery["searchInbox"] = true;
				}
				
				/**********************************CUSTOM CODE***************************************************************/

				// We always want to implement ascending sort for tlm
				searchQuery["sortField"]="taskID";
				searchQuery["sortAscending"]="true";

				/**********************************END CUSTOM CODE***************************************************************/

				
				var searchTerms = [];
				if(isCustomSearch){
					var customSearchPanel = element.find("#search-criteria-"+taskTypeIdSource+"-"+source);
					if(source == TLMSourceConstants.KL_TASKTYPE || source == TLMSourceConstants.TLM_PROCESS_INSTANCES){
						customSearchPanel = jQuery("#search-filter-"+taskTypeIdSource+"-"+source);
					}
					
						customSearchPanel.find(".saved-search-container").children().each(function(){
						
						var searchName = jQuery(this).find(".criteria-combo-box").val();
						var isBDDateType = false;
						//For Index Fields we need to get the search term as display name and not field name
						if(jQuery(this).find(".criteria-combo-box").find(":selected").attr("datatype")&&
								jQuery(this).find(".criteria-combo-box").find(":selected").attr("datatype")=="indexfields"){
							searchName=jQuery(this).find(".criteria-combo-box").find(":selected").attr("termname");
							var bdType = jQuery(this).find(".criteria-combo-box").find(":selected").attr("data-bdtype");
							if("java.util.Date" == bdType){
								isBDDateType = true;
							}
						}
						
						var searchValue = jQuery(this).find(".criteriaValue :visible").first().val();
						
						if(searchName=="lastModifiedDate"){
							if(searchValue!="0"){
								_this.$scope.getDateRange(searchValue,searchQuery,3,searchTerms);
							}				
						}
						else if(searchName=="lastAcceptedDate"){
							if(searchValue!="0"){
								_this.$scope.getDateRange(searchValue,searchQuery,4,searchTerms);
							}						
						}else if(searchName=="createdDate"){
							if(searchValue!="0"){
								_this.$scope.getDateRange(searchValue,searchQuery,5,searchTerms);
							}						
						}else if(searchName=="expireDate"){
							if(searchValue!="0"){
								_this.$scope.getDateRange(searchValue,searchQuery,6,searchTerms);	
							}						
						}else if(searchName=="collaborationProcessID"){
							
							if(searchValue=="Yes"){
								searchValue = "is not null";
							}
							if(searchValue=="No"){
								searchValue = "is null";
							}						
							searchTerms.push({"termName":searchName,
								"operator":searchValue});
						}else if(searchName=="processInstanceID"){
							searchTerms.push({"termName":searchName,
								"operator":"like","termValue":searchValue});					
						}else if(isBDDateType){
							_this.$scope.getDateRange(searchValue,searchQuery,7,searchTerms,null,searchName);
						}else{
							searchTerms.push({"termName":searchName,
								"operator":"=","termValue":searchValue});
						}					
					});
				}
				else{
					var searchValue =element.find("#search-criteria-"+taskTypeIdSource+"-"+source).closest(".tlm-container").find(".search-text-tlm").val();
					searchQuery["keyword"]=searchValue;
					_this.$scope.isTlmBasicSearchClear = true;
				}
				if(source == TLMSourceConstants.TLM_PROCESS_INSTANCES){
					searchTerms.push({"termName": "processInstanceID","operator":"=","termValue":_this.$scope.selectedProcessInstanceID});
				}
				if(source != TLMSourceConstants.TLM_PROCESS_INSTANCES && source != LIST_MANAGEMENT_CONSTANT.TLM_INBOX){
					searchTerms.push({"termName": "taskTypeID","operator":"=","termValue":taskTypeId});
				}
				searchQuery["searchTerms"]=searchTerms;
				
				for(var key in searchTerms){
					if(searchTerms.hasOwnProperty(key) && searchTerms[key].termName === "tags"){
						searchQuery["includeBusinessData"] = false;
						break;
					}
				}
				var searchQueryJson = JSON.stringify(searchQuery);
				
				_this.$scope.lmService.updateTLMSearchQuery(taskTypeId,source,searchQueryJson);
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchQueryJson").replace("{1}",searchQueryJson));
				
				if(source === TLMSourceConstants.KL_TASKTYPE){
					_this.$scope.invokeRESTForKeyLinks(this.restClient,this.scope,searchQueryJson,function(response,source){
						// callback To do
					},source,taskTypeId,scope.keyLinkSavedSearchId);
				}else if(source === TLMSourceConstants.TLM_INBOX){
					_this.$scope.invokeRESTForTaskListInbox(_this.$scope.restClient,_this.$scope,searchQueryJson,function(response,source){
					},source,REST_URLS.TASK_INBOX_TASK_LIST_POST,taskTypeId+"/"+_this.$scope.config.params.selectedSavedSearchInGadget);
				}
				else{
					_this.$scope.invokeRESTForTaskList(searchQueryJson,undefined,source,true);	
				}
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","executeTLMSearch()"));
			};
			
			this.$scope.executeSavedSearch=function(uuid,taskTypeId,isCustomSearch,source,pageNum,pageSize, element){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","executeSavedSearch()"));
				
				element.closest("#tlm-search-panel-"+uuid).slideUp("fast");
				
				var searchQuery ={};
				var pageSize = _this.$scope.lmService.tlmPaginationCache[source].pageSize;
				_this.$scope.lmService.tlmPaginationCache[source].pageNumber = 1;
				
				_this.$scope.config.params.additionalProperties.postData.pageNum = _this.$scope.lmService.tlmPaginationCache[source].pageNumber;
				_this.$scope.config.params.additionalProperties.postData.pageSize = _this.$scope.lmService.tlmPaginationCache[source].pageSize;
				
				//scope.showTLMLoader(source);
				searchQuery["pageSize"]=pageSize;
				searchQuery["pageNum"]=1;
				searchQuery["pageCountReq"]="true";
				
				var includeBusinessData = false;
				var businessDataFields = _this.$scope.sharedService.getTLMBusinessDataFieldsPerTaskType(taskTypeId);
				if(businessDataFields && businessDataFields.length>0){
					includeBusinessData=true;
				}
				searchQuery["includeBusinessData"]=includeBusinessData;
				
				if(_this.$scope.utilService.isTrue(_this.$scope.config.params.showOnlyMyTask)){
					searchQuery["searchInbox"] = true;
				}
				
				/**********************************CUSTOM CODE***************************************************************/

				// We always want to implement ascending sort for tlm
				searchQuery["sortField"]="taskID";
				searchQuery["sortAscending"]="true";

				/**********************************END CUSTOM CODE***************************************************************/

				var searchTerms = [];
				if(isCustomSearch){
					
					element.closest(".existing-saved-search-container").find("#existing-saved-searh-details-container-"+uuid).find(".saved-search-container").children().each(function(){
						
						var searchName;
						var searchContainer = jQuery(this);

						var isBusinessData= false;
						var isBDDateType = false;
						//For Index Fields we need to get the search term as display name and not field name
						if(searchContainer.find(".criteria-combo-box").find(":selected").attr("datatype")&&
								searchContainer.find(".criteria-combo-box").find(":selected").attr("datatype")=="indexfields"){
							searchName=searchContainer.find(".criteria-combo-box").find(":selected").attr("termname");
							isBusinessData = true;
							var bdType = jQuery(this).find(".criteria-combo-box").find(":selected").attr("data-bdtype");
							if("java.util.Date" == bdType){
								isBDDateType = true;
							}
							
						}else{
							searchName = searchContainer.find(".criteria-combo-box").val();
						}
						var searchValue = searchContainer.find(".criteriaValue."+searchName).last().children().first().val();
						
						if(isBusinessData){
							searchValue = searchContainer.find(".criteriaValue."+searchContainer.find(".criteria-combo-box").val()).last().children().first().val();
						}
						
						if(searchContainer.find(".criteriaValue."+searchName).last().hasClass("whn-peoplepicker")){
							var select = searchContainer.find(".criteriaValue."+searchName).last().children().first();
							var options = select.find("option");
							searchValue= new Array();
							for(var i=0;i<options.length;i++){
								searchValue.push(jQuery(options[i]).val());
							}
							
						}
						/*if(searchName=="assignedToList"){
							for(var key in searchValue){
								if(searchValue.hasOwnProperty(key)){
									searchTerms.push({"termName":searchName,
										"operator":"=","termValue":searchValue[key]});
								}
							}
						}*/
						if(searchName=="lastModifiedDate"){
							if(searchValue!="0"){
								_this.$scope.getDateRange(searchValue,searchQuery,3,searchTerms);
							}				
						}
						else if(searchName=="lastAcceptedDate"){
							if(searchValue!="0"){
								_this.$scope.getDateRange(searchValue,searchQuery,4,searchTerms);
							}						
						}else if(searchName=="createdDate"){
							if(searchValue!="0"){
								_this.$scope.getDateRange(searchValue,searchQuery,5,searchTerms);
							}						
						}else if(searchName=="expireDate"){
							if(searchValue!="0"){
								_this.$scope.getDateRange(searchValue,searchQuery,6,searchTerms);	
							}						
						}else if(searchName=="collaborationProcessID"){
							
							if(searchValue=="Yes"){
								searchValue = "is not null";
							}
							if(searchValue=="No"){
								searchValue = "is null";
							}						
							searchTerms.push({"termName":searchName,
								"operator":searchValue});
						}else if(searchName=="processInstanceID"){
							searchTerms.push({"termName":searchName,
								"operator":"like","termValue":searchValue});					
						}else if(isBDDateType){
							_this.$scope.getDateRange(searchValue,searchQuery,7,searchTerms,null,searchName);
						}else{
							searchTerms.push({"termName":searchName,
								"operator":"=","termValue":searchValue});
						}
						
					});
				}
				
				if(source != LIST_MANAGEMENT_CONSTANT.TLM_INBOX){	
					searchTerms.push({"termName": "taskTypeID","operator":"=","termValue":taskTypeId});				
				}
				searchQuery["searchTerms"]=searchTerms;
				for(var key in searchTerms){
					if(searchTerms.hasOwnProperty(key) && searchTerms[key].termName === "tags"){
						searchQuery["includeBusinessData"] = false;
						break;
					}
				}
			
				var searchQueryJson = JSON.stringify(searchQuery);
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchQueryJson").replace("{1}",JSON.stringify(searchQuery)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
				
				if(source != TLMSourceConstants.TLM_INBOX){										
					_this.$scope.lmService.updateTLMSearchQuery(taskTypeId,source,searchQueryJson);
					_this.$scope.invokeRESTForTaskList(searchQueryJson,undefined,source,true);				
				}
				else{
					_this.$scope.lmService.updateTLMSearchQuery(taskTypeId,source,searchQueryJson);
					_this.$scope.invokeRESTForTaskListInbox(_this.$scope.restClient,_this.$scope,searchQueryJson,function(response,source){
					},source,REST_URLS.TASK_INBOX_TASK_LIST_POST,taskTypeId+"/"+_this.$scope.config.params.selectedSavedSearchInGadget);
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","executeSavedSearch()"));
			};
			
			this.$scope.clearTLMSearch=function(taskTypeId,isCustomSearch,source,url, element){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","clearTLMSearch()"));
				
				var taskTypeIdSource = taskTypeId;
				/*if(taskTypeId == "KL"){
					taskTypeId = jQuery("#keyLinksTLM").attr("klTaskTypeId");
				}*/
				//_this.$scope.showTLMLoader(source);
				var searchQuery ={};
				searchQuery["pageSize"]=_this.$scope.lmService.tlmPaginationCache[source].pageSize;
				_this.$scope.lmService.tlmPaginationCache[source].pageNumber = 1;
				searchQuery["pageNum"]=1;
				searchQuery["pageCountReq"]="true";
				
				var includeBusinessData = false;
				var businessDataFields = _this.$scope.sharedService.getTLMBusinessDataFieldsPerTaskType(_this.$scope.config.params.typeId)
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "businessDataFields").replace("{1}",JSON.stringify(businessDataFields)));
				
				if(businessDataFields && businessDataFields.length >0){
					includeBusinessData=true;
				}
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "includeBusinessData").replace("{1}",JSON.stringify(includeBusinessData)));
				searchQuery["includeBusinessData"]=includeBusinessData;
				
				if(!(source === TLMSourceConstants.KL_TASKTYPE)){
					var searchTerms = [];
					searchTerms.push({"termName": "taskTypeID","operator":"=","termValue":taskTypeId});
					searchTerms.push({"termName": "parentTaskID","operator":"is null"});
					searchTerms.push({"termName": "status","operator":"<>","termValue":"Completed"});
					searchQuery["searchTerms"]=searchTerms;
				}
				
				var jsonData = JSON.stringify(searchQuery);
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "jsonData").replace("{1}",jsonData));
				
				if(source === TLMSourceConstants.KL_TASKTYPE){
					invokeRESTForKeyLinks(this.restClient,this.scope,jsonData,null,source,taskTypeId,scope.keyLinkSavedSearchId);
				}else if(source == TLMSourceConstants.TLM_PROCESS_INSTANCES && scope.selectedProcessInstanceID){
					invokeRESTForProcessInstance(this.restClient,this.scope,scope.selectedProcessInstanceID)
				}else{
					_this.$scope.invokeRESTForTaskList(jsonData,null,source);
				}
				

				_this.$scope.clearTLMSearchBox(taskTypeIdSource,isCustomSearch,source, element);	
				_this.$scope.lmService.clearTLMSearchQuery(taskTypeId,source);
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","clearTLMSearch()"));
			};
			
			this.$scope.clearTLMSearchBox = function(taskTypeId,isCustomSearch,source, element){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","clearTLMSearchBox()"));
				
				var searchBoxElement = element.closest(".lm-container").find("#search-text-lm-" + _this.$scope.uuid);
				
				searchBoxElement.closest(".lm-container").find(".search-icon-whn-basic").removeClass("disable-events");
				if (searchBoxElement.attr("placeholder") == PlaceholderConstants.CUSTOM_SEARCH_PLACEHOLDER) {
					isCustomSearch = true;
					searchBoxElement.attr("placeholder",_this.$scope.config.geti18n().SBPCORI0839);
				}	
				
				if(isCustomSearch){
					
					element.closest("#tlm-search-panel-" + _this.$scope.uuid).find("#search-criteria-"+taskTypeId+"-"+source).children().each(function(){
						jQuery(this).find(".criteriaValue").each(function(){
							if(jQuery(this).css('display') == 'block'){
								jQuery(this).closest(".criteria").find(".lm-saved-search-minus-icon").trigger("click")
							}
						});
						
					});
					var criteriaComboBox=element.closest("#tlm-search-panel-" + _this.$scope.uuid).find("#search-criteria-"+taskTypeId+"-"+source).find(".criteria-combo-box");
					if(criteriaComboBox.val() == "status"){
						element.closest("#tlm-search-panel-" + _this.$scope.uuid).find("#search-criteria-"+taskTypeId+"-"+source).find(".criteria-status-combo").val("");
					}else{
						criteriaComboBox.val("status").trigger("change");
					}
				}else{
					_this.$scope.isTlmBasicSearchClear = false;
					element.closest("#tlm-search-panel-" + _this.$scope.uuid).find("#search-criteria-"+taskTypeId+"-"+source).closest(".lm-container").find(".search-text-lm").val("");
					element.closest("#tlm-search-panel-" + _this.$scope.uuid).find("#search-criteria-"+taskTypeId+"-"+source).closest(".lm-container").find(".search-clear-icon-whn-basic").hide();
				}
				 // finally clear the text box irrespective of the search type.
			     searchBoxElement.val("");
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","clearTLMSearchBox()"));
			};
			
			this.$scope.invokeRESTForTaskList=function(jsonData,callBack,source,isSearch, isPagination){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","invokeRESTForTaskList()"));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_LIST_POST.url));
				
				_this.restClient.invoke(REST_URLS.TASK_LIST_POST, function(response,status, headers, config,$scope) {
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_LIST_POST.url).replace("{1}", JSON.stringify(response)));
					$scope.updateTLMTable(response, undefined, callBack);
				}, function(response,status, headers, config,$scope) {
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_LIST_POST.url).replace("{1}", JSON.stringify(response)));
					_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.TASK_LIST_POST.url,"source":_this.$scope.instance});
				},null,jsonData,_this.$scope);	
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","invokeRESTForTaskList()"));
			};
			
			this.$scope.invokeRESTForTaskListInbox=function(restClient,$scope,jsonData,callBack,source,url,params){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","invokeRESTForTaskListInbox()"));
				
				if(typeof url =="undefined"){
					url=REST_URLS.TASK_LIST_POST;
				}
				if(typeof params =="undefined"){
					params="";
				}
				_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", url.url));
				restClient.invoke(url, function(response,status, headers, config,scope) {
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", url.url).replace("{1}", JSON.stringify(response)));
					var taskList=response.tasks;
					var taskGridRowsInbox = [];
					for(var i in taskList){
						if(taskList.hasOwnProperty(i)){
							var row = {};
							taskList[i].inboxName=scope.inboxName;
							row=setTaskDataForTreeGrid(row,taskList[i],_this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CUURENT_USER_ID),TLMSourceConstants.TLM_INBOX, scope);
							row.showChildren=false;
							row.indent=0;//added
							row._collapsed=true;
							taskGridRowsInbox.push(row);
						}
					}
					scope.taskGridRowsInbox = angular.copy(taskGridRowsInbox);
					scope.originalGridRows = taskGridRowsInbox;
					scope.totalRecords = response.totalRecords;
					scope.lmService.tlmPaginationCache[TLMSourceConstants.TLM_INBOX].totalRecords = response.totalRecords;
					if(callBack!=null){
						callBack(response,source);
					}
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.REFRESH_TLM+"_"+scope.uuid).replace("{1}",JSON.stringify(scope.taskGridRowsInbox)));
					scope.eventBus.fireEvent(EventConstants.REFRESH_TLM+"_"+scope.uuid,JSON.stringify(scope.taskGridRowsInbox));
					
				}, function(response,status, headers, config,$scope) {
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", url.url).replace("{1}", JSON.stringify(response)));
					$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + url.url,"source":_this.$scope.instance});
				},null,jsonData,$scope,params);	
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","invokeRESTForTaskListInbox()"));
			};
			
			
			this.$scope.savedSearchUpdateCallback= function(savedSearchResponse,uuid,source,taskTypeId, element){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","savedSearchUpdateCallback()"));
				
				var savedSearchSelectionBox;
				if(source == TLMSourceConstants.TLM_PROCESSTYPE){
					savedSearchSelectionBox = jQuery("#"+taskTypeId +"_PLM").find("#savedSearch-selection-"+uuid);
				}else{
					savedSearchSelectionBox = element;
				}
				var savedSearchResponseInput = [];
				
				if(savedSearchResponse && savedSearchResponse != null && savedSearchResponse.savedSearchInput){
					savedSearchResponseInput = savedSearchResponse.savedSearchInput;
				}
				savedSearchSelectionBox.find('optgroup').empty();
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchResponseInput").replace("{1}",JSON.stringify(savedSearchResponseInput)));
				if(savedSearchResponseInput){
					var savedSearchList = [];
					
					if(savedSearchResponseInput.constructor == Object){
						savedSearchList.push(savedSearchResponseInput);
						
					}else{
						savedSearchList=savedSearchResponseInput;
					}
					
								
					for(var i=0;i<savedSearchList.length;i++){
						var savedSearchOptionBox = savedSearchSelectionBox;
						
						if(savedSearchList[i].global =="true"){
							savedSearchOptionBox.find("#publicSavedSearch").append("<option value='" +savedSearchList[i].ID + "' savedSearchValue='" +savedSearchList[i].displayName+ "'>" +savedSearchList[i].displayName +"</option >");
						}else if(savedSearchList[i].global =="false"){
							savedSearchOptionBox.find("#privateSavedSearch").append("<option value='" +savedSearchList[i].ID + "' savedSearchValue='" +savedSearchList[i].displayName+ "'>" +savedSearchList[i].displayName +"</option >");
						}
					}
				}
				_this.$scope.isSavedSearchSelected(uuid, element);
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","savedSearchUpdateCallback()"));
			};
			
			this.$scope.isSavedSearchSelected = function(uuid,element, source){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","isSavedSearchSelected()"));
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "type").replace("{1}",JSON.stringify(_this.$scope.config.params.type)));
				if(_this.$scope.config.params.type == "plm"){
					
				}else{
					var savedSearchDetailsContainer = element.closest(".existing-saved-search-container").find("#existing-saved-searh-details-container-"+uuid);
					if(element.val() == "select"){//Disable
						element.closest(".existing-saved-search-container").find("#show-detail-"+uuid).addClass("disable-content");
						element.closest(".existing-saved-search-container").find("#delete-saved-search-"+uuid).addClass("disable-content");
						element.closest(".existing-saved-search-container").find("#execute-saved-search-"+uuid).addClass("bc-button-disabled");
						
						_this.$scope.isShowDetailsHidden = true;
					}else{ //Enable
						element.closest(".existing-saved-search-container").find("#show-detail-"+uuid).removeClass("disable-content");
						element.closest(".existing-saved-search-container").find("#delete-saved-search-"+uuid).removeClass("disable-content");
						element.closest(".existing-saved-search-container").find("#execute-saved-search-"+uuid).removeClass("bc-button-disabled");
					}
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","isSavedSearchSelected()"));
			};
			
			this.$scope.getDateRange=function(value,searchQuery,type, searchTerms,processSearchType,field){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getDateRange()"));
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "value").replace("{1}",JSON.stringify(value)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchQuery").replace("{1}",JSON.stringify(searchQuery)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "type").replace("{1}",JSON.stringify(type)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchTerms").replace("{1}",JSON.stringify(searchTerms)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "processSearchType").replace("{1}",JSON.stringify(processSearchType)));
				
				
				var end    = moment().utc();
				var momentUtc = moment().utc();
				var start = 0;
				var tzOffset = new Date().getTimezoneOffset()*60000;
				var predefined = true;
				if(isNaN(value)){
					switch (value) {
					case "THIS_DAY":
						start = moment().utc().startOf('day');
						end = moment().utc().endOf('day');
						break;
					case "THIS_WEEK":
						start = moment().utc().startOf('week');
						end = moment().utc().endOf('week');
						break;
					case "THIS_MONTH":
						start = moment().utc().startOf('month');
						end = moment().utc().endOf('month');
						break;
					case "THIS_YEAR":
						start = moment().utc().startOf('year');
						end = moment().utc().endOf('year');
						break;
					case "PREVIOUS_DAY":
						start = moment().utc().subtract('day',1).startOf('day');
						end = moment().utc().subtract('day',1).endOf('day');
						break;
					case "PREVIOUS_WEEK":
						start = moment().utc().subtract('week',1).startOf('week');
						end = moment().utc().subtract('week',1).endOf('week');
						break;
					case "PREVIOUS_MONTH":
						start = moment().utc().subtract('month',1).startOf('month');
						end = moment().utc().subtract('month',1).endOf('month');
						break;
					case "PREVIOUS_YEAR":
						start = moment().utc().subtract('year',1).startOf('year');
						end = moment().utc().subtract('year',1).endOf('year');
						break;
					}
					if(type < 3){
					if(processSearchType=="lastUpdatedDate" || processSearchType=="startDate"){	
						searchQuery["fromDate"] = (start.valueOf())+tzOffset;
						searchQuery["toDate"] = (end.valueOf())+tzOffset;
				    }
					return;
					}
				}else{
					predefined = false;
				}	
					var range = parseInt(value);			
					
				if(type==1 ){
				    start = moment().utc().add('milliseconds',range);
				    if(processSearchType=="lastUpdatedDate"){	
				    	searchQuery["fromDate"] = (start.valueOf());
				    	searchQuery["toDate"] = (end.valueOf());
				    }else if(processSearchType=="startDate"){
				    	searchQuery["fromDate"] = (start.valueOf())+tzOffset;
						searchQuery["toDate"] = (end.valueOf())+tzOffset;
				    }
				}if(type==2){
	                start = moment().utc().add('milliseconds',range);
	                searchQuery["fromDate"] = (start.valueOf());
					searchQuery["toDate"] = (end.valueOf());
				}else if(type==3){
					if(predefined){
						searchTerms.push({"termName":"lastModifiedDate",
							"operator":"between","termValue":value});
					}else{
						searchTerms.push({"termName":"lastModifiedDate",
							"operator":">=","termValue":value});
					}
				}else if(type==4){				
					if(predefined){
						searchTerms.push({"termName":"lastAcceptedDate",
							"operator":"between","termValue":value});
					}else{
						searchTerms.push({"termName":"lastAcceptedDate",
							"operator":">=","termValue":value});
					}
				}else if(type==5){			
					if(predefined){
						searchTerms.push({"termName":"createdDate",
							"operator":"between","termValue":value});
					}else{
						searchTerms.push({"termName":"createdDate",
							"operator":">=","termValue":value});
					}
				}else if(type==6){
					if(predefined){
						searchTerms.push({"termName":"expireDate",
							"operator":"between","termValue":value});
					}else{
						searchTerms.push({"termName":"expireDate",
							"operator":">=","termValue":value});
					}
				}else if(type==7){
					if(value){
						searchTerms.push({"termName":field,
							"operator":">=","termValue":start.valueOf(),"termType":"date"});
						searchTerms.push({"termName":field,
							"operator":"<=","termValue":end.valueOf(),"termType":"date"});
					}else {	//For "All" option
						searchTerms.push({"termName":field,
							"operator":"=","termValue":""});
					}
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getDateRange()"));
			};
			
			this.$scope.deleteSavedSearch = function(dialogMessage,taskTypeId,uuid, element){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","deleteSavedSearch()"));
				
				var selectedSavedSearchName = element.val();

				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "selectedSavedSearchName").replace("{1}",JSON.stringify(selectedSavedSearchName)));
				var dialogMessage = dialogMessage.replace("{0}",selectedSavedSearchName);
				_this.$scope.partialsLoaderService.launchConfirmDialog(dialogMessage,_this.$scope.deleteSavedSearchOkCallback,"",new Array(uuid, element));
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","deleteSavedSearch()"));
			};
			
			this.$scope.deleteSavedSearchOkCallback = function(params,source){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","deleteSavedSearchOkCallback()"));
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "params").replace("{1}",JSON.stringify(params)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
				
				if(params&& params[0]){
					var uuid = params[0];
					var element = params[1];
					var source = source;

					var savedSearchID = element.closest(".existing-saved-search-container").find("#savedSearch-selection-" + _this.$scope.uuid).val();
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchID").replace("{1}",JSON.stringify(savedSearchID)));
					if(savedSearchID){
						//delete TaskType Specific Saved Search
						var pathParams = [];
						var requestFrom =element.attr("tasktypename");;
						if(source != TLMSourceConstants.TLM_INBOX){
							requestFrom = requestFrom+"_TLM";
						}
						pathParams.push(requestFrom);
						pathParams.push(savedSearchID);
						
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pathParams").replace("{1}",JSON.stringify(pathParams)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.DELETE_SAVED_SEARCH.url));
						_this.restClient.invoke(REST_URLS.DELETE_SAVED_SEARCH,function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.DELETE_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
							if(response!=null){
								element.closest(".existing-saved-search-container").find("#existing-saved-searh-details-container-"+uuid).addClass("hidden");
								_this.$scope.isShowDetailsHidden=true;
								_this.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.GENERIC_DELETED_SUCCESS_NOTIFICATION.replace("{0}",savedSearchID));
								_this.$scope.getSavedSearchesPerTask(_this.$scope.config.params.typeId,_this.$scope.savedSearchUpdateCallback,uuid,source, null, element);
								_this.eventBus.fireEvent(EventConstants.SAVED_SEARCH_DELETE_CHART_REFRESH,savedSearchID);
								
							}
							
						},function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.DELETE_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
							_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR +REST_URLS.DELETE_SAVED_SEARCH.url,"source":_this.$scope.instance} );
						},"","",_this.$scope,pathParams);
						
						//delete all taskType Saved Search
						var pathParams = [];
						var requestFrom =element.attr("tasktypename");
						var source = element.attr("source");
						if(source != TLMSourceConstants.TLM_INBOX){
							requestFrom = "tlm";
						}
						pathParams.push(requestFrom);
						pathParams.push(savedSearchID);
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pathParams").replace("{1}",JSON.stringify(pathParams)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.DELETE_SAVED_SEARCH.url));

						_this.restClient.invoke(REST_URLS.DELETE_SAVED_SEARCH,function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.DELETE_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
							if(response!=null){
								element.closest(".existing-saved-search-container").find("#existing-saved-searh-details-container-"+uuid).addClass("hidden");
								_this.$scope.isShowDetailsHidden=true;
								_this.$scope.getSavedSearchesPerTask(_this.$scope.config.params.typeId,_this.$scope.savedSearchUpdateCallback,uuid,source, null, element);
							}
							
						},function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.DELETE_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
							_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR +REST_URLS.DELETE_SAVED_SEARCH .url,"source":_this.$scope.instance});
						},"","",_this.$scope,pathParams);
						
					}else{
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR +REST_URLS.DELETE_SAVED_SEARCH.url,"source":_this.$scope.instance});
					}
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","deleteSavedSearchOkCallback()"));
			};
			
			
			this.$scope.updateSavedSearch=function(uuid,source, element){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateSavedSearch()"));
				
				var dialogMessage = MessageConstants.SAVED_SEARCH_UPDATE_CONFIRMATION;
				_this.$scope.partialsLoaderService.launchConfirmDialog(dialogMessage,function(){
					if(uuid){
						//update TaskType Specific Saved Search
						var savedSearchName =element.val();
						var isGlobal = element.find(":selected").closest("optgroup").attr("id") ==="privateSavedSearch" ? "false":"true";
						var requestFrom = element.attr("tasktypename");
						if(source != TLMSourceConstants.TLM_INBOX){
							requestFrom = requestFrom+"_TLM";
						}
						var savedSearchInput = {
								"ID":savedSearchName,
								"searchTerms": _this.$scope.getSearchTerms(uuid,true,requestFrom, element),
								"requestFrom":requestFrom,
								"global":isGlobal,
						};
						
						//SBP-2820
						var termsLength = savedSearchInput.searchTerms.length;
						var termsWhichRequireValues = [];
						var j = 0;
						for(var i =0;i<termsLength;i++)
						{
							var termName = savedSearchInput.searchTerms[i].termName;
							if(termName == "createdBy" || termName == "lastModifiedBy" || termName == "assignedToList" || termName == "lastAcceptedBy" || termName == "acceptedByList")
								{
									if(!savedSearchInput.searchTerms[i].termValue || savedSearchInput.searchTerms[i].termValue.length == 0 || savedSearchInput.searchTerms[i].termValue=="")
										{												
											termsWhichRequireValues[j]=termName;
											j++;
										}
								}
												
							}
						if(termsWhichRequireValues && termsWhichRequireValues.length>0)
						 {
						   _this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.SAVED_SEARCH_REQUIRED_SEARCH_TERM_VALUES ,"source":_this.$scope.instance});
							return;
						 }
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchInput").replace("{1}",JSON.stringify(savedSearchInput)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.UPDATE_SAVED_SEARCH.url));
						
						_this.restClient.invoke(REST_URLS.UPDATE_SAVED_SEARCH,function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.UPDATE_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
							$scope.savedSearchCancelCallback(element);
							_this.eventBus.fireEvent(NotificationConstants.SUCCESS,MessageConstants.GENERIC_SAVED_SUCCESS_NOTIFICATION.replace("{0}",savedSearchName));
						},function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.UPDATE_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
							_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message": MessageConstants.RESTCALL_ERROR +REST_URLS.CREATE_SAVED_SEARCH.url ,"source":_this.$scope.instance});
						},"",savedSearchInput,_this.$scope);
						
						//update all taskType Saved Search
						var savedSearchName =element.val();
						var isGlobal = element.find(":selected").closest("optgroup").attr("id") ==="privateSavedSearch" ? "false":"true";
						var requestFrom = element.attr("tasktypename");
						var source = element.attr("source");
						if(source != TLMSourceConstants.TLM_INBOX){
							requestFrom = "tlm";
						}
						var savedSearchInput = {
								"ID":savedSearchName,
								"searchTerms": _this.$scope.getSearchTerms(uuid,true,requestFrom, element),
								"requestFrom":requestFrom,
								"global":isGlobal,
						};
						
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchInput").replace("{1}",JSON.stringify(savedSearchInput)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.UPDATE_SAVED_SEARCH.url));
						_this.restClient.invoke(REST_URLS.UPDATE_SAVED_SEARCH,function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.UPDATE_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
							$scope.savedSearchCancelCallback(element);
						},function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.UPDATE_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
							_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message": MessageConstants.RESTCALL_ERROR +REST_URLS.CREATE_SAVED_SEARCH.url ,"source":_this.$scope.instance});
						},"",savedSearchInput,_this.$scope);
					}
				});
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateSavedSearch()"));
			};
			
			this.$scope.getSearchTerms = function(uuid,isExisting,requestFrom, element){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getSearchTerms()"));
				
				var searchTerms = new Array();
				var term={};
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "requestFrom").replace("{1}",JSON.stringify(requestFrom)));
				if(requestFrom == "INBOX"){
					term.termName = "taskTypeID";
					term.termType ="";
					term.termValue=[];
					term.termValue.push(_this.$scope.config.params.typeId);
					searchTerms.push(term);
				}
				
				var uuid=uuid;
				var searchTermList ;
				if(isExisting){
					searchTermList= element.closest(".existing-saved-search-container").find(".saved-search-container:visible").children();
				}else{
					searchTermList = element.closest("#tlm-search-panel-" + _this.$scope.uuid).find(".new-saved-search-container .saved-search-container:visible").children();
				}
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchTermList").replace("{1}",JSON.stringify(searchTermList)));
				if(searchTermList){
					searchTermList.each(function(){
						var individualTerms = jQuery(this);
						var searchTermValue = [];
						term={};
						term.termValue=[];
						term.termName = individualTerms.find(".criteria-combo-box").val();
						term.termType="";
						//For Index Fields we need to get the search term as display name and not field name
						if(individualTerms.find(".criteria-combo-box").find(":selected").attr("datatype")&&
								individualTerms.find(".criteria-combo-box").find(":selected").attr("datatype")=="indexfields"){
							term.termName=individualTerms.find(".criteria-combo-box").find(":selected").attr("termname");
							term.isBusinessDataField = true;
						}
						
						if (individualTerms.find(".criteriaValue."+term.termName).hasClass("whn-peoplepicker")){
							var options = individualTerms.find(".criteriaValue :visible").first().find("option");
							 searchTermValue = jQuery.map(options,function(option){
								return option.value;
							});
						}else{
							searchTermValue=individualTerms.find(".criteriaValue :visible").first().val();
						}
						
						if(searchTermValue.constructor == Array){
							term.termValue = searchTermValue;
						}else{
							term.termValue.push (searchTermValue);
						}
						
						if(term.termName.indexOf("lastAcceptedDate") > -1 || 
								term.termName.indexOf("createdDate") > -1 ||  
								term.termName.indexOf("expireDate") > -1 || 
								term.termName.indexOf("lastModifiedDate") > -1 ||
								term.termName.indexOf("lastModifiedDate") > -1){
							term.termType="date";
						}else if(term.termName.indexOf("acceptedByList") > -1 ||
									term.termName.indexOf("assignedToList") > -1 ||
									term.termName.indexOf("createdBy") > -1 ||
									term.termName.indexOf("lastAcceptedBy") > -1 ||
									term.termName.indexOf("lastModifiedBy") > -1){
							term.termType="principal";
						}
						
						searchTerms.push(term);
						
					});
				}
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchTerms").replace("{1}",JSON.stringify(searchTerms)));
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getSearchTerms()"));
				return searchTerms;
			};
			
			this.$scope.hasBusinessDataTerms = function(uuid, isExisting, requestFrom, element){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","hasBusinessDataTerms()"));
				
				var searchTerms = _this.$scope.getSearchTerms(uuid, isExisting, requestFrom, element);
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchTerms").replace("{1}",JSON.stringify(searchTerms)));
				for(var i=0;i<searchTerms.length;i++){
					if(searchTerms[i].isBusinessDataField){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "hasBusinessDataTerms").replace("{1}",JSON.stringify(true)));
						return true;
					}
				}
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "hasBusinessDataTerms").replace("{1}",JSON.stringify(false)));
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","hasBusinessDataTerms()"));
				return false;
			};
			
			this.$scope.savedSearchCancelCallback = function(element){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","savedSearchCancelCallback()"));
				jQuery("#createSaveSearchModallm").find(".lm-savedSearchName_class").val("");
				jQuery("#createSaveSearchModallm").find(".lm-savedSearchDesc_class").val("");
				jQuery("#createSaveSearchModallm").find(".lm-publicSavedSearch_class").removeAttr("checked");
				jQuery("#createSaveSearchModallm").find("input#lmSavedSearch").removeAttr("disabled");
//				jQuery(".privateSavedSearch_class" ).each(function() {
//					  $(this).checked=true;
//					  
//				});
				jQuery("#createSaveSearchModallm").find(".lm-privateSavedSearch_class")[0].checked=true;
				jQuery("#createSaveSearchModallm").find("#lm-savedSearchName").val("");			
				jQuery("#createSaveSearchModallm").find("#lm-savedSearchDesc").val("");
				jQuery("#createSaveSearchModallm").find("#lm-publicSavedSearch").removeAttr("checked");
				jQuery("#createSaveSearchModallm").find("#lm-privateSavedSearch").prop("checked","checked");
				jQuery("#lm-createSaveSearchOkClick").addClass("disable-button");
				jQuery("#createSaveSearchOkClicklm").addClass("disable-button");
				jQuery("#lmSavedSearch").removeAttr("checked");
				jQuery("#tasktypelmSavedSearch").prop("checked","checked")
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","savedSearchCancelCallback()"));
			};
			
			this.$scope.launchCreateSaveSearchDialog = function(okClickCallback,cancelClickCallback,taskTypeID,uuid,dialogMessage,source, element){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchCreateSaveSearchDialog()"));
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
				
				if(source == TLMSourceConstants.TLM_INBOX){
					if(dialogMessage&& dialogMessage !="null" && dialogMessage !="undefined"){
						jQuery("#createSaveSearchModal").html(dialogMessage);
					}				
					
					jQuery("#createSaveSearchModal").modal({
						 backdrop: false,
				         keyboard: true,
				         show: false
					});
					
					jQuery('#createSaveSearchModal').modal();
				    if(typeof okClickCallback!="undefined"){
				    	jQuery("#createSaveSearchOkClick").unbind("click");
						jQuery("#createSaveSearchOkClick").bind("click",function(){
							okClickCallback(uuid,taskTypeID);
							jQuery('#createSaveSearchModal').modal('hide');
						});
				    }
				    if(cancelClickCallback){
				    	jQuery("#createSavedSearchCancelClick").unbind("click");
				    	jQuery("#createSavedSearchCancelClick").bind("click",function(){
				    		cancelClickCallback();
				    		jQuery('#createSaveSearchModal').modal('hide');
				    	});
				    }
				}
				else{
					if(dialogMessage && dialogMessage !="null" && dialogMessage !="undefined"){
						jQuery("#createSaveSearchModallm").html(dialogMessage);
					} 
					if(_this.$scope.hasBusinessDataTerms(uuid, false, source, element)){
						//disable field Shared With: "All task types"
						jQuery("#createSaveSearchModallm").find("input#lmSavedSearch").attr("disabled","disabled");
					}
					jQuery("#createSaveSearchModallm").modal({
						 backdrop: false,
				         keyboard: true,
				         show: false
					});
					jQuery('#createSaveSearchModallm').modal();
				    if(typeof okClickCallback!="undefined"){
				    	jQuery("#createSaveSearchOkClicklm").unbind("click");
						jQuery("#createSaveSearchOkClicklm").bind("click",function(){
							okClickCallback(uuid,taskTypeID, element);
							jQuery('#createSaveSearchModallm').modal('hide');
						});
				    }
				    if(cancelClickCallback){
				    	jQuery("#createSavedSearchCancelClicklm").unbind("click");
				    	jQuery("#createSavedSearchCancelClicklm").bind("click",function(){
				    		cancelClickCallback();
				    		jQuery('#createSaveSearchModallm').modal('hide');
				    	});
				    }
				}
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchCreateSaveSearchDialog()"));
				
			};
			
			this.$scope.savedSearchOkCallback = function(uuid, taskTypeId, element){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","savedSearchOkCallback()"));
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",JSON.stringify(uuid)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
				
				if(uuid){
					var savedSearchName =jQuery("#lm-savedSearchName").val();
					var savedSearchDesc = jQuery("#lm-savedSearchDesc").val();
					//SBP-3204:Create a saved search as public(visibility) is coming under private heading 
					var isGlobal=jQuery("#lm-publicSavedSearch:checked").size() == 1?true:false;
					var isGlobaltlm=jQuery("#lmSavedSearch:checked").size() == 1?true:false;
					var istasktypeTLM=jQuery("#tasktypelmSavedSearch:checked").size() == 1?true:false;
					
					var requestFrom = element.attr("tasktypename");
					
					var source = element.attr("source");
					//SBP-956 New custom search created on Custom Inbox should not get displayed on TLM 

					if(source != TLMSourceConstants.TLM_INBOX){
						if(istasktypeTLM == "true"){
							requestFrom = "TLM";
							var savedSearchInput = {
									"ID":savedSearchName,
									"description":savedSearchDesc,
									"global":isGlobaltlm,
									"requestFrom":requestFrom,
									"searchTerms": _this.$scope.getSearchTerms(uuid,false,requestFrom, element)
							};
						}
						else{						
							requestFrom = requestFrom+"_TLM";
							var savedSearchInput = {
									"ID":savedSearchName,
									"description":savedSearchDesc,
									"global":isGlobaltlm,
									"requestFrom":requestFrom,
									"searchTerms": _this.$scope.getSearchTerms(uuid,false,requestFrom, element)
							};
						}
					}
					else{
						var savedSearchInput = {
								"ID":savedSearchName,
								"description":savedSearchDesc,
								"global":isGlobal,
								"requestFrom":requestFrom,
								"searchTerms": _this.$scope.getSearchTerms(uuid,false,requestFrom, element)
						};
					}
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchInput").replace("{1}",JSON.stringify(savedSearchInput)));
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_SAVED_SEARCH.url));
					_this.restClient.invoke(REST_URLS.GET_SAVED_SEARCH,function(response,status,headers,config,$scope){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
						var existingSavedSearches = [];
						if(!response)
							response = {};
						if(response.savedSearchInput && response.savedSearchInput.constructor == Object){
							existingSavedSearches.push(response.savedSearchInput);
						}else if(response.savedSearchInput && response.savedSearchInput.constructor == Array){
							existingSavedSearches = response.savedSearchInput;
						}
						
						for(i=0;i<existingSavedSearches.length;i++){
							if(existingSavedSearches[i].ID ===savedSearchName){
								_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":" '"+savedSearchName+"' " +MessageConstants.SAVED_SEARCH_NAME_EXISTS,"source":_this.$scope.instance});
								return;
							}
						}
						
						//SBP-2820: Update Saved Search with Empty values for user throwing Rest Call Fail Error
						var termsLength = savedSearchInput.searchTerms.length;
						var termsWhichRequireValues = [];
						var j = 0;
						for(var i =0;i<termsLength;i++)
							{
							var termName = savedSearchInput.searchTerms[i].termName;
							if(termName == "createdBy" || termName == "lastModifiedBy" || termName == "assignedToList" || termName == "lastAcceptedBy" || termName == "acceptedByList")
								{
								if(!savedSearchInput.searchTerms[i].termValue || savedSearchInput.searchTerms[i].termValue.length == 0 || savedSearchInput.searchTerms[i].termValue=="")
									{												
									termsWhichRequireValues[j]=termName;
									j++;
									}
								}
							
							}
						if(termsWhichRequireValues && termsWhichRequireValues.length>0)
							{
							_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.SAVED_SEARCH_REQUIRED_SEARCH_TERM_VALUES ,"source":_this.$scope.instance});
							return;
							}
						_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CREATE_SAVED_SEARCH.url));
						_this.restClient.invoke(REST_URLS.CREATE_SAVED_SEARCH,function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.CREATE_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
							_this.$scope.savedSearchCancelCallback();
							_this.eventBus.fireEvent(NotificationConstants.SUCCESS,MessageConstants.GENERIC_SAVED_SUCCESS_NOTIFICATION.replace("{0}",savedSearchName));
						},function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.CREATE_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
							_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR +REST_URLS.CREATE_SAVED_SEARCH.url,"source":_this.$scope.instance} );
						},"",savedSearchInput,_this.$scope);
						
					},function(response,status,headers,config,$scope){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR +REST_URLS.GET_SAVED_SEARCH.url,"source":_this.$scope.instance} );
					},"","",_this.$scope,requestFrom);
				}else{
					_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.CREATE_SAVED_SEARCH_ERROR_MESSAGE,"source":_this.$scope.instance});
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","savedSearchOkCallback()"));
			};
			
			this.$scope.isValidSavedSearchName = function(){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","isValidSavedSearchName()"));
				var okButton = jQuery("#lm-createSaveSearchOkClick");
				if(jQuery("#lm-savedSearchName").val().length<=0){
					if(!okButton.hasClass("disable-button")){
						okButton.addClass("disable-button")
					}
				}else{
					jQuery("#lm-createSaveSearchOkClick").removeClass("disable-button")
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","isValidSavedSearchName()"));
			};

			this.$scope.isValidSavedSearchNamelm = function(){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","isValidSavedSearchNamelm()"));
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","isValidSavedSearchNamelm()"));
				var okButton = jQuery("#createSaveSearchOkClicklm");
				if(jQuery("#lm-savedSearchName").val().length<=0){
					if(!okButton.hasClass("disable-button")){
						okButton.addClass("disable-button")
					}
				}else{
					jQuery("#createSaveSearchOkClicklm").removeClass("disable-button")
				}
			};
			
			this.$scope.launchCreateSaveSearchPlmDialog = function(okClickCallback,cancelClickCallback,pKey,uuid,dialogMessage){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchCreateSaveSearchPlmDialog()"));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pKey").replace("{1}",JSON.stringify(pKey)));
				
				if(dialogMessage && dialogMessage !="null" && dialogMessage !="undefined"){
					jQuery("#createSaveSearchModalPlm-"+uuid).html(dialogMessage);
				}
				
				jQuery("#createSaveSearchModalPlm-" +uuid).modal({
					 backdrop: false,
			         keyboard: true,
			         show: false
				});
				
				jQuery("#createSaveSearchModalPlm-"+uuid).modal();
			    if(typeof okClickCallback!="undefined"){
			    	jQuery("#createSaveSearchOkClickPlm-"+uuid).unbind("click");
					jQuery("#createSaveSearchOkClickPlm-"+uuid).bind("click",function(){
						okClickCallback(uuid,pKey);
						jQuery('#createSaveSearchModalPlm-'+uuid).modal('hide');
					});
			    }
			    if(cancelClickCallback){
			    	jQuery("#createSavedSearchCancelClickPlm-"+uuid).unbind("click");
			    	jQuery("#createSavedSearchCancelClickPlm-"+uuid).bind("click",function(){
			    		cancelClickCallback(uuid);
			    		jQuery("#createSaveSearchModalPlm-"+uuid).modal('hide');
			    	});
			    }
			    _this.$scope.isValidSavedSearchNameInPlm(uuid);
			    _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchCreateSaveSearchPlmDialog()"));
			};
			
			this.$scope.savedSearchOkCallbackPlm = function(uuid,pKey){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","savedSearchOkCallbackPlm()"));
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pKey").replace("{1}",JSON.stringify(pKey)));
				if(uuid){
					var requestFrom = pKey;
					var savedSearchName = _this.$scope.savedSearchNamePlmText;
					var savedSearchDesc = _this.$scope.savedSearchDescPlmText;
					var isGlobal = _this.$scope.plmSavedSearchType == "true" ? true :false;
					
					var savedSearchInput = {
							"ID":savedSearchName,
							"description":savedSearchDesc,
							"global":isGlobal,
							"requestFrom":requestFrom,
							"searchTerms": _this.$scope.getSearchTermsPlm(uuid,false),
					};
				
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchInput").replace("{1}",JSON.stringify(savedSearchInput)));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_SAVED_SEARCH.url));
					
					_this.restClient.invoke(REST_URLS.GET_SAVED_SEARCH,function(response,status,headers,config,$scope){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
						var existingSavedSearches = [];
						if(!response)
							response = {};
						if(response.savedSearchInput && response.savedSearchInput.constructor == Object){
							existingSavedSearches.push(response.savedSearchInput);
						}else if(response.savedSearchInput && response.savedSearchInput.constructor == Array){
							existingSavedSearches = response.savedSearchInput;
						}
						
						for(i=0;i<existingSavedSearches.length;i++){
							if(existingSavedSearches[i].ID ===savedSearchName){
								_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":" '"+savedSearchName+"' " +MessageConstants.SAVED_SEARCH_NAME_EXISTS,"source":_this.$scope.instance});
								return;
							}
						}	
						
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchInput").replace("{1}",JSON.stringify(savedSearchInput)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CREATE_SAVED_SEARCH.url));
						
						_this.restClient.invoke(REST_URLS.CREATE_SAVED_SEARCH,function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.CREATE_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
							_this.$scope.savedSearchCancelCallbackPlm(uuid);
							_this.eventBus.fireEvent(NotificationConstants.SUCCESS,MessageConstants.GENERIC_SAVED_SUCCESS_NOTIFICATION.replace("{0}",savedSearchName));
						},function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
							_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR +REST_URLS.CREATE_SAVED_SEARCH.url,"source":_this.$scope.instance} );
						},"",savedSearchInput,_this.$scope);
						
					},function(response,status,headers,config,$scope){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.CREATE_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR +REST_URLS.GET_SAVED_SEARCH.url,"source":_this.$scope.instance} );
					},"","",_this.$scope,requestFrom.replace("/","%2F"));
				}else{
					_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.CREATE_SAVED_SEARCH_ERROR_MESSAGE,"source":_this.$scope.instance});
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","savedSearchOkCallbackPlm()"));
			};
			
			this.$scope.getSearchTermsPlm = function(uuid,isExisting,requestFrom){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getSearchTermsPlm()"));
				
				var searchTerms = new Array();
				var term={};
				
				if(requestFrom == "INBOX"){
					term.termName = "taskTypeID";
					term.termType ="";
					term.termValue=[];
					term.termValue.push(scope.taskTypeId);
					searchTerms.push(term);
				}
				
				var uuid=uuid;
				var searchTermList ;
				if(isExisting){
					searchTermList= jQuery("[uuid='" + uuid + "']").find(".existing-saved-search-container .saved-search-container:visible").children();
				}else{
					searchTermList = jQuery("[uuid='" + uuid + "']").find(".new-saved-search-container .saved-search-container:visible").children();
				}
				
				if(searchTermList){
					searchTermList.each(function(){
						var individualTerms = jQuery(this);
						var searchTermValue = [];
						term={};
						term.termValue=[];
						term.termName = individualTerms.find(".criteria-combo-box").val();
						term.termType="";
						//For Index Fields we need to get the search term as display name and not field name
						if(individualTerms.find(".criteria-combo-box").find(":selected").attr("datatype")&&
								individualTerms.find(".criteria-combo-box").find(":selected").attr("datatype")=="indexfields"){
							term.termName=individualTerms.find(".criteria-combo-box").find(":selected").attr("termname");
						}
						
						if (individualTerms.find(".criteriaValue."+term.termName).hasClass("whn-peoplepicker")){
							var options = individualTerms.find(".criteriaValue :visible").first().find("option");
							 searchTermValue = jQuery.map(options,function(option){
								return option.value;
							});
						}else{
							searchTermValue=individualTerms.find(".criteriaValue :visible").first().val();
						}
						
						if(searchTermValue.constructor == Array){
							term.termValue = searchTermValue;
						}else{
							term.termValue.push (searchTermValue);
						}
						
						if(term.termName.indexOf("lastAcceptedDate") > -1 || 
								term.termName.indexOf("createdDate") > -1 ||  
								term.termName.indexOf("expireDate") > -1 || 
								term.termName.indexOf("lastModifiedDate") > -1 ||
								term.termName.indexOf("lastModifiedDate") > -1){
							term.termType="date";
						}else if(term.termName.indexOf("acceptedByList") > -1 ||
									term.termName.indexOf("assignedToList") > -1 ||
									term.termName.indexOf("createdBy") > -1 ||
									term.termName.indexOf("lastAcceptedBy") > -1 ||
									term.termName.indexOf("lastModifiedBy") > -1){
							term.termType="principal";
						}
						
						searchTerms.push(term);
						
					});
				}
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchTerms").replace("{1}",JSON.stringify(searchTerms)));
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getSearchTermsPlm()"));
				return searchTerms;
			};
			
			this.$scope.savedSearchCancelCallbackPlm = function(uuid){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","savedSearchCancelCallbackPlm()"));
				_this.$scope.initOrClearPLMSavedSearchModel(uuid);
				jQuery('#createSaveSearchModalPlm-'+uuid).modal('hide');
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","savedSearchCancelCallbackPlm()"));
			};
			
			this.$scope.initOrClearPLMSavedSearchModel = function(uuid){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initOrClearPLMSavedSearchModel()"));
				_this.$scope.savedSearchNamePlmText="";
				_this.$scope.savedSearchDescPlmText="";
				_this.$scope.plmSavedSearchType = "false";
				if(uuid)
					jQuery("#savedSearchNamePlm-"+uuid).val(""); // Fix for SBP-2249 (Issue-3)
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initOrClearPLMSavedSearchModel()"));
			};
			
			this.$scope.clearPLMSearch = function(processKey,isCustomSearch,uuid,index){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","clearPLMSearch()"));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "processKey").replace("{1}",JSON.stringify(processKey)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isCustomSearch").replace("{1}",JSON.stringify(isCustomSearch)));
				
				_this.$scope.clearPLMSearchBox(uuid,isCustomSearch);
				_this.$scope.getProcessInstances(processKey,undefined, _this.$scope.badgeType, PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER, PAGE_CONSTANTS.DEFAULT_PAGE_SIZE,uuid)
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","clearPLMSearch()"));
			};
			
			this.$scope.clearPLMSearchBox = function(uuid,isCustomSearch,noSearchToggle){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","clearPLMSearchBox()"));
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isCustomSearch").replace("{1}",JSON.stringify(isCustomSearch)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "noSearchToggle").replace("{1}",JSON.stringify(noSearchToggle)));
				
				if(!(noSearchToggle && noSearchToggle == true)){
					jQuery(".plm-search-criteria-"+uuid).closest(".plm-search").slideToggle("fast");
				}
				var searchBox = jQuery(".search-text-plm-"+uuid);
				searchBox.val("");	
				var container =  searchBox.closest(".plm-container");
				var clearElement =container.find(".plm-close");
				
				if(clearElement.hasClass("plm-clear-custom")){
					isCustomSearch=true;
					searchBox.attr("placeholder", _this.$scope.config.geti18n().SBPCORI0839);
					container.find(".search-icon-basic-plm").removeClass("disable-events");
					clearElement.removeClass("plm-clear-custom");
				}
				
				if(isCustomSearch){
					var customSearchFields = searchBox.closest(".plm-container").find(".plm-search .criteria");
					
					customSearchFields.each(function(element){
						jQuery(this).find(".bc-saved-search-minus-icon").trigger("click");
					});
					
					var criteriaComboBox = searchBox.closest(".plm-container").find(".plm-search .criteria .criteria-combo-box");
					
					if(criteriaComboBox.val() == "status"){
						searchBox.closest(".plm-container").find(".plm-search .criteria .criteria-status-combo").val("");
					}else{
						criteriaComboBox.val("status").trigger("change");
					}
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","clearPLMSearchBox()"));
			};
			
			this.$scope.executePLMSearch=function(processKey,isCustomSearch,uuid,index,resetPagination){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","executePLMSearch()"));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "processKey").replace("{1}",JSON.stringify(processKey)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isCustomSearch").replace("{1}",JSON.stringify(isCustomSearch)));
				
				var searchQuery ={};
				searchQuery["pageSize"]=PROCESS_CB_CONSTANTS.PLM_DEFAULT_PAGESIZE;
				searchQuery["pageNumber"]=PROCESS_CB_CONSTANTS.PLM_DEFAULT_PAGENUMBER;
				searchQuery["businessConsoleRequest"]=true;
				searchQuery["processKey"] = processKey;
				
				if(isCustomSearch){
					jQuery(".plm-search-criteria-"+uuid).children().each(function(){
						var searchName = jQuery(this).find(".criteria-combo-box").val();
						var searchValue = jQuery(this).find(".criteriaValue :visible").first().val();
						
						if(searchName=="lastUpdatedDate" && searchValue!="0"){
							 _this.$scope.getDateRange(searchValue,searchQuery,1,"","lastUpdatedDate");
						}
						else if(searchName=="startDate" && searchValue!="0"){
                        	 _this.$scope.getDateRange(searchValue,searchQuery,2, "","startDate");
						}else{
							searchQuery[searchName] = searchValue;	
						}
					});
					jQuery(".plm-search-criteria-"+uuid).closest(".plm-search").slideToggle("fast");
					jQuery(".search-text-plm-"+uuid).val(PlaceholderConstants.CUSTOM_SEARCH_PLACEHOLDER);
				}else{
					var searchValue =jQuery(".search-text-plm-"+uuid).val();
					searchQuery["customId"] = searchValue;
				}
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchQuery").replace("{1}",JSON.stringify(searchQuery)));
				if(jQuery(".search-text-plm-"+uuid).val().trim().length<=0){
					if(_this.$scope.badgeType == "1"){ // select default badge on search clear 
						_this.$scope.getProcessInstances(processKey,undefined,PROCESS_CB_CONSTANTS.DEFAULT_PLM_BADGE_TYPE,PROCESS_CB_CONSTANTS.PLM_DEFAULT_PAGENUMBER,PROCESS_CB_CONSTANTS.PLM_DEFAULT_PAGESIZE,uuid);
						var payload = {
								"type":LIST_MANAGEMENT_CONSTANT.PLM_TABLE,
								"uuid":_this.uuid,	//uuid is inherited from workstream (if used under workstream),
								"badgeType":_this.$scope.badgeType
						};
						_this.eventBus.fireEvent(EventConstants.LM_CUSTOM_SEARCH, payload);
					}
					return;// Do nothing on empty search
				}else{
					_this.$scope.badgeType == "1";
					_this.$scope.pageNumPLM = searchQuery["pageNumber"];
					_this.$scope.pageSizePLM = searchQuery["pageSize"];
					var payload = {
							"type":LIST_MANAGEMENT_CONSTANT.PLM_TABLE,
							"uuid":_this.uuid,	//uuid is inherited from workstream (if used under workstream)
							"badgeType":""
					};
					_this.eventBus.fireEvent(EventConstants.LM_CUSTOM_SEARCH, payload);
				}
				var searchQueryJson = JSON.stringify(searchQuery);
				_this.$scope.processService.updatePLMSearchQuery(uuid, searchQueryJson);
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.PROCESS_TASK_INSTANCE_SEARCH_POST.url));
				_this.restClient.invoke(REST_URLS.PROCESS_TASK_INSTANCE_SEARCH_POST, function(responseText,status, headers, config,$scope) {
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.PROCESS_TASK_INSTANCE_SEARCH_POST.url).replace("{1}", JSON.stringify(responseText)));
		                var processInstances = responseText.processBadges.instances;
		                _this.$scope.totalProcessInstancesCount = responseText.processInstanceCount.instancesCount;
		                var detailsPortletAlias = "wmp" + responseText.detailsPortletAlias;
						for(var i=0;i<processInstances.length;i++){
		                    	var processInstance = processInstances[i];
		                    	var lastDate = new Date(processInstance.lastTime);
		                    	processInstance.lastTime = jQuery.format.date(lastDate, "dd MMM yyyy H:mm:ss");
		                    	processInstance.processdetail = "/webm.apps.mon.biz.process.instance.detail?" + detailsPortletAlias + ".modelId=" + processKey
		                    	+ '&' + detailsPortletAlias + ".instanceId=" + processInstance.instanceId;
		                }
						if(typeof _this.$scope.lmService!="undefined"){
							_this.$scope.lmService.addCachedGridRows(PLMSourceConstants.PLM_PROCESSTYPE,processInstances, processKey);
						}
						_this.$scope.plmGridRows = JSON.stringify(processInstances);
						if(resetPagination){
							_this.$scope.pageNumPLM = 1;
						}
						_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.PLM_LOADED+"_"+uuid).replace("{1}",JSON.stringify(_this.$scope.plmGridRows)));
						var payload = {"pageNumPLM": _this.$scope.pageNumPLM, "pageSizePLM": _this.$scope.pageSizePLM, "totalProcessInstancesCount":_this.$scope.totalProcessInstancesCount};
						_this.$scope.eventBus.fireEvent(EventConstants.PLM_LOADED+"_"+uuid, _this.$scope.plmGridRows, payload);
					
				}, function(response,status, headers, config,$scope) {
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.PROCESS_TASK_INSTANCE_SEARCH_POST.url).replace("{1}", JSON.stringify(response)));
					_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.PROCESS_TASK_INSTANCE_SEARCH_POST.url,"source":_this.$scope.instance});
				},"",searchQueryJson,_this.$scope);
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","executePLMSearch()"));
			};
			
			this.$scope.executePaginatedPLMSearch=function(uuid, searchQuery){
				var scope=_this.$scope;
				scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","executePaginatedPLMSearch"));
				scope.pageNumPLM = searchQuery.pageNumber;
				scope.pageSizePLM = searchQuery.pageSize;
				var searchQueryJson = JSON.stringify(searchQuery);
				scope.processService.updatePLMSearchQuery(uuid, searchQueryJson);
				scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.PROCESS_TASK_INSTANCE_SEARCH_POST.url));
				this.restClient.invoke(REST_URLS.PROCESS_TASK_INSTANCE_SEARCH_POST, function(responseText,status, headers, config,$scope) {
						$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.PROCESS_TASK_INSTANCE_SEARCH_POST.url).replace("{1}", JSON.stringify(responseText)));
		                var processInstances = responseText.processBadges.instances;
		                scope.totalProcessInstancesCount = responseText.processInstanceCount.instancesCount;
		                var detailsPortletAlias = "wmp" + responseText.detailsPortletAlias;
		                scope.logger.debug("detailsPortletAlias="+detailsPortletAlias);
						for(var i=0;i<processInstances.length;i++){
		                    	var processInstance = processInstances[i];
		                    	var lastDate = new Date(processInstance.lastTime);
		                    	processInstance.lastTime = jQuery.format.date(lastDate, "dd MMM yyyy H:mm:ss");
		                    	processInstance.processdetail = "/webm.apps.mon.biz.process.instance.detail?" + detailsPortletAlias + ".modelId=" + scope.selectedProcessKey
		                    	+ '&' + detailsPortletAlias + ".instanceId=" + processInstance.instanceId;
		                }
						if(typeof scope.tlmService!="undefined"){
								scope.tlmService.addCachedGridRows(PLMSourceConstants.PLM_PROCESSTYPE,processInstances, scope.selectedPLMCB);
						}
		                scope.plmGridRows = JSON.stringify(processInstances);
		                var payload = {"pageNumPLM": scope.pageNumPLM, "pageSizePLM": scope.pageSizePLM, "totalProcessInstancesCount": scope.totalProcessInstancesCount};
		             	scope.eventBus.fireEvent(EventConstants.PLM_LOADED+"_"+uuid, scope.plmGridRows,payload);
					
				}, function(response,status, headers, config,$scope) {
					$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.PROCESS_TASK_INSTANCE_SEARCH_POST.url).replace("{1}", JSON.stringify(response)));
					$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.PROCESS_TASK_INSTANCE_SEARCH_POST.url,"source":_this.$scope.instance});
				},"",searchQueryJson,scope);
				scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","executePaginatedPLMSearch"));
			};
			
			this.$scope.deleteSavedSearchPlm = function(dialogMessage,pKey,uuid){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","deleteSavedSearchPlm()"));
				
				var selectedSavedSearchName = jQuery("#savedSearch-selection-plm-"+uuid).val();
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "selectedSavedSearchName").replace("{1}",JSON.stringify(selectedSavedSearchName)));
				var dialogMessage = dialogMessage.replace("{0}",selectedSavedSearchName);
				var params = [];
				params.push(uuid);
				params.push(selectedSavedSearchName);
				params.push(pKey);
				_this.$scope.partialsLoaderService.launchConfirmDialog(dialogMessage,_this.$scope.deleteSavedSearchPlmOkCallback,"",params);
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","deleteSavedSearchPlm()"));
			};
			
			this.$scope.deleteSavedSearchPlmOkCallback = function(params,source){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","deleteSavedSearchPlmOkCallback()"));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "params").replace("{1}",JSON.stringify(params)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
				
				if(params&& params[0]){
					var uuid = params[0];
					var savedSearchID = params[1];
					var pKey = params[2];
					
					if(savedSearchID){
						//delete TaskType Specific Saved Search
						var pathParams = [];
						var requestFrom =pKey.replace("/","%2F");
						
						pathParams.push(requestFrom);
						pathParams.push(savedSearchID);
						
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchID").replace("{1}",JSON.stringify(savedSearchID)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.DELETE_SAVED_SEARCH.url));
						_this.restClient.invoke(REST_URLS.DELETE_SAVED_SEARCH,function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.DELETE_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
							if(response!=null){
								//jQuery("#existing-saved-searh-details-container-plm-"+uuid).addClass("hidden");
								//scope.isShowDetailsHidden=true;
								_this.eventBus.fireEvent(NotificationConstants.SUCCESS,MessageConstants.GENERIC_DELETED_SUCCESS_NOTIFICATION.replace("{0}",savedSearchID));
								_this.$scope.getSavedSearchPerProcess(pKey,_this.$scope.savedSearchPLMUpdateCallback,uuid);
							}
							
						},function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.DELETE_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
							_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message": MessageConstants.RESTCALL_ERROR +REST_URLS.DELETE_SAVED_SEARCH.url,"source":_this.$scope.instance});
						},"","",_this.$scope,pathParams);
					}else{
						_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message": MessageConstants.RESTCALL_ERROR +REST_URLS.DELETE_SAVED_SEARCH.url,"source":_this.$scope.instance});
					}
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","deleteSavedSearchPlmOkCallback()"));
			};
			
			this.$scope.getSavedSearchPerProcess = function(pKey,callback,uuid){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getSavedSearchPerProcess()"));
				var requestFrom = pKey.replace("/","%2F");

				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pKey").replace("{1}",JSON.stringify(pKey)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "requestFrom").replace("{1}",JSON.stringify(requestFrom)));
				
				if(requestFrom && requestFrom != ""){
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_SAVED_SEARCH.url));
					_this.restClient.invoke(REST_URLS.GET_SAVED_SEARCH,function(response,status,headers,config,$scope){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
						if(response && response.savedSearchInput){
							if( response.savedSearchInput.constructor == Object){
								_this.$scope.processSavedSearch =[];
								_this.$scope.processSavedSearch.push(response.savedSearchInput);
							}else{
								_this.$scope.processSavedSearch = response.savedSearchInput;
							}
						}
						if(callback != undefined){
							callback(response,uuid,pKey);
						}else if(callback == ""){
							return response;
						}
					},function(response,status,headers,config,$scope){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
						_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message": MessageConstants.RESTCALL_ERROR +REST_URLS.GET_SAVED_SEARCH.url,"source":_this.$scope.instance});
						_this.$scope.processSavedSearch =[];
					},"","",_this.$scope,requestFrom);
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getSavedSearchPerProcess()"));
			};
			
			
			this.$scope.savedSearchPLMUpdateCallback= function(savedSearchResponse,uuid,pKey){
						
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","savedSearchPLMUpdateCallback()"));
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchResponse").replace("{1}",JSON.stringify(savedSearchResponse)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pKey").replace("{1}",JSON.stringify(pKey)));
				
				var savedSearchSelectionBox = jQuery("#savedSearch-selection-plm-"+uuid);
				var savedSearchResponseInput = [];
				if(savedSearchResponse && savedSearchResponse != null && savedSearchResponse.savedSearchInput){
					savedSearchResponseInput = savedSearchResponse.savedSearchInput;
				}

				savedSearchSelectionBox.find('optgroup').empty();
				if(savedSearchResponseInput){
					var savedSearchList = [];
					
					if(savedSearchResponseInput.constructor == Object){
						savedSearchList.push(savedSearchResponseInput);
					}else{
						savedSearchList=savedSearchResponseInput;
					}
								
					for(var i=0;i<savedSearchList.length;i++){
						var savedSearchOptionBox = savedSearchSelectionBox;
						
						if(savedSearchList[i].global =="true"){
							savedSearchOptionBox.find(".publicSavedSearchPlm").append("<option value='" +savedSearchList[i].ID + "' savedSearchValue='" +savedSearchList[i].displayName+ "'>" +savedSearchList[i].displayName +"</option >");
						}else if(savedSearchList[i].global =="false"){
							savedSearchOptionBox.find(".privateSavedSearchPlm").append("<option value='" +savedSearchList[i].ID + "' savedSearchValue='" +savedSearchList[i].displayName+ "'>" +savedSearchList[i].displayName +"</option >");
						}
					}
				}
				savedSearchSelectionBox.trigger("change");
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","savedSearchPLMUpdateCallback()"));
			};
			
			this.$scope.isValidSavedSearchNameInPlm = function(uuid){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","isValidSavedSearchNameInPlm()"));
				var okButton = jQuery("#createSaveSearchOkClickPlm-"+uuid);
				if(jQuery("#savedSearchNamePlm-"+uuid).val().length<=0){
					if(!okButton.hasClass("disable-button")){
						okButton.addClass("disable-button")
					}
				}else{
					jQuery("#createSaveSearchOkClickPlm-"+uuid).removeClass("disable-button")
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","isValidSavedSearchNameInPlm()"));
			};
			
			this.$scope.switchShowHideText = function(){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","switchShowHideText()"));
				if(_this.$scope.getIsShowDetailsHidden()){
					_this.$scope.savedSearchShowHideText = MessageConstants.SHOW_DETAILS;
				}else{
					_this.$scope.savedSearchShowHideText = MessageConstants.HIDE_DETAILS;
				}
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchShowHideText").replace("{1}",JSON.stringify(_this.$scope.savedSearchShowHideText)));
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","switchShowHideText()"));
			};
			
			this.$scope.toggleIsShowDetailsHidden = function(){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","toggleIsShowDetailsHidden()"));
				_this.$scope.isShowDetailsHidden = !(_this.$scope.isShowDetailsHidden);
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isShowDetailsHidden").replace("{1}",JSON.stringify(_this.$scope.isShowDetailsHidden)));
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","toggleIsShowDetailsHidden()"));
			};
			
			this.$scope.getIsShowDetailsHidden = function(){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getIsShowDetailsHidden()"));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isShowDetailsHidden").replace("{1}",JSON.stringify(_this.$scope.isShowDetailsHidden)));
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getIsShowDetailsHidden()"));
				return _this.$scope.isShowDetailsHidden;
			};
			
			this.$scope.setShowDetailsHidden = function(){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setShowDetailsHidden()"));
				_this.$scope.isShowDetailsHidden = true;
				_this.$scope.switchShowHideText();
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isShowDetailsHidden").replace("{1}",JSON.stringify(_this.$scope.isShowDetailsHidden)));
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setShowDetailsHidden()"));
			};
			
			this.$scope.setAllowedCollaborationTasks = function(allowedCollaborationTasks){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setAllowedCollaborationTasks()"));
				_this.$scope.allowedCollaborationTasks = allowedCollaborationTasks;
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "allowedCollaborationTasks").replace("{1}",JSON.stringify(_this.$scope.allowedCollaborationTasks)));
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setAllowedCollaborationTasks()"));
			};
			
			this.$scope.getTaskChildren=function(taskId,source,getNewChild){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTaskChildren()"));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "getNewChild").replace("{1}",JSON.stringify(getNewChild)));
				
				var showCachedData = false;
				//scope.showTLMLoader(source);
				//Fix for SBP-844
				if(_this.$scope.originalGridRows&&_this.$scope.lmService.getCachedGridRows(source, _this.$scope.config.params.typeId)){
					_this.$scope.originalGridRows=_this.$scope.lmService.getCachedGridRows(source, _this.$scope.config.params.typeId);
				}
				if(_this.$scope.originalGridRows){
					_this.$scope.originalGridRows.each(function(node){//show cached data
						if(node.m_parentTaskID==taskId){
							showCachedData=true;
						}
					});
				}
			
				
				if(getNewChild != undefined && getNewChild && _this.$scope.originalGridRows){
					showCachedData = false;
					_this.$scope.originalGridRows.each(function(element){
							if(element.id == taskId){
								element.childTaskCount = element.childTaskCount +1;
							}
						});
					_this.$scope.taskGridRows = JSON.stringify(_this.$scope.originalGridRows);
					_this.$scope.plmTreeGridRows =_this.$scope.taskGridRows;
				}
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "showCachedData").replace("{1}",JSON.stringify(showCachedData)));
				if(showCachedData){
					var payload = {};
					payload['taskTypeId'] = _this.$scope.config.params.typeId;
					payload['response'] = {};
					var tasks = angular.copy(_this.$scope.originalGridRows); 
					payload.response.tasks = tasks;
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}",EventConstants.REFRESH_LIST_TASK_CHILDREN + '_'+ _this.$scope.uuid).replace("{1}",JSON.stringify(payload)));
					_this.eventBus.fireEvent(EventConstants.REFRESH_LIST_TASK_CHILDREN + '_'+ _this.$scope.uuid,payload);
					
					return;
				}
				
				if(!showCachedData){
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_COLLABORATION.url));
				_this.restClient.invoke(
					REST_URLS.TASK_COLLABORATION, 
					function(response,status, headers, config,scope) {
						var childTasks = response.tasks;
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_COLLABORATION.url).replace("{1}", JSON.stringify(response)));
						if( typeof childTasks !="undefined"&&Object.prototype.toString.call( childTasks ) != '[object Array]' ) {
							childTasks = new Array();
							childTasks.push(response.tasks);
						}
						var newGridRows = new Array();
						if(_this.$scope.originalGridRows){
							_this.$scope.originalGridRows.each(function(elem){
								if(elem.m_parentTaskID != taskId){
									newGridRows.push(elem);
								}
								var parent = elem;
									
								if(elem.id==taskId){
									parent._collapsed=false;
									if(typeof childTasks=="undefined"){
										parent._collapsed=null;
									}
									for (var childElem in childTasks){
										if(childTasks.hasOwnProperty(childElem)){
											if(typeof parent.indent !="undefined"){
												var row = {};
												row=setLMTaskDataForTreeGrid(row,childTasks[childElem],"administrator",source, _this.$scope);
												row.indent=parent.indent+1;
												row._collapsed=true;
												newGridRows.push(row);
											}
										}								
									}
								}
							});
						}
						_this.$scope.taskGridRows = JSON.stringify(newGridRows);
						_this.$scope.plmTreeGridRows = _this.$scope.taskGridRows;
						_this.$scope.originalGridRows=newGridRows;
						_this.$scope.taskExpandedGridRows = JSON.stringify(newGridRows);
						
						_this.$scope.lmService.addCachedGridRows(source,newGridRows, _this.$scope.config.params.typeId)
						
						var payload = {};
						payload['taskTypeId'] = _this.$scope.config.params.typeId;
						payload['response'] = {};
						var tasks = angular.copy(_this.$scope.originalGridRows); 
						payload.response.tasks = tasks;	
						_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.REFRESH_LIST_TASK_CHILDREN + '_'+ _this.$scope.uuid).replace("{1}",JSON.stringify(payload)));
						_this.eventBus.fireEvent(EventConstants.REFRESH_LIST_TASK_CHILDREN + '_'+ _this.$scope.uuid,payload);
						
					}, 
					function(response,status,headers,config) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_COLLABORATION.url).replace("{1}", JSON.stringify(response)));
					},
					[{"name":"taskId","value":taskId}],
					"",
					_this.$scope);	
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTaskChildren()"));
			};
			
			// -------------------------- Begin Configure Columns ---------------------------
			
			this.$scope.config.configureColumns = function(config){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","configureColumns()"));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.LOAD_ILM_CONFIG_COLUMNS));
				_this.$scope.sharedService.addIlmConfig(_this.$scope.uuid, config);
				_this.$scope.eventBus.fireEvent(EventConstants.LOAD_ILM_CONFIG_COLUMNS);
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","configureColumns()"));
			};
			
			this.$scope.config.getListManagementMaxColumns = function(){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getListManagementMaxColumns()"));
				var maxColumns = _this.$scope.sharedService.getConstantValue('PREFERENCE_CONSTANTS','TASK_LIST_MANAGEMENT_MAX_COLUMNS');
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "ListManagementMaxColumns").replace("{1}",JSON.stringify(maxColumns)));
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getListManagementMaxColumns()"));
				return _this.$scope.sharedService.getListManagementMaxColumns(maxColumns);
			};
			
			this.$scope.config.initValues = function(config){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initValues()"));
				config.params.businessSelectedColumns = [];
				config.params.businessNonSelectedColumns = [];
				
				config.params.selectedColumns = [];
				config.params.nonSelectedColumns = [];
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initValues()"));
			};
			
			this.$scope.config.getSelectedColumns = function(config){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getSelectedColumns()"));
				if(config != undefined && config.params.selectedColumns.length == 0){
					config.params.selectedColumns = _this.$scope.sharedService.getTLMDefaultColumns();
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getSelectedColumns()"));
			};
			
			this.$scope.config.getNonSelectedColumns = function(config){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getNonSelectedColumns()"));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "config").replace("{1}",JSON.stringify(config)));
				var selectedColumns = [];
				
				if(config != undefined && config.params.selectedColumns.length == 0){
					var selectedColumns = _this.$scope.sharedService.getTLMDefaultColumns();
				}
				else{
					var selectedColumns = config.params.selectedColumns;
				}
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "selectedColumns").replace("{1}",JSON.stringify(selectedColumns)));

				var tlmColumnsList = _this.$scope.sharedService.getTLMColumnList();
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmColumnsList").replace("{1}",JSON.stringify(tlmColumnsList)));
				var j = 0;
				config.params.nonSelectedColumns=[];
				for(var i = 0 ; i < tlmColumnsList.length; i++){
					if(selectedColumns.indexOf(tlmColumnsList[i]) == -1){
						config.params.nonSelectedColumns[j++] = tlmColumnsList[i];
					}
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getNonSelectedColumns()"));
			};
			
			this.$scope.config.getBusinessDataColumnsForLM = function(config){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getBusinessDataColumnsForLM()"));
				
				var _config = config;
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "config.taskSelected").replace("{1}",JSON.stringify(config.taskSelected)));
				if(config.taskSelected != undefined && config.taskSelected != ""){
					var taskTypeId = config.taskLabelToIdMap[config.taskSelected];
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_INDEX_FIELDS_GET.url));
					
					_this.restClient.invoke(REST_URLS.TASK_INDEX_FIELDS_GET, function(response,status, headers, config) {
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_INDEX_FIELDS_GET.url).replace("{1}", JSON.stringify(response)));
					if(response !=null){
						_this.$scope.lmService.updateBusinessDataColumns(taskTypeId,response.taskBusinessDataField);
					//	_this.getAllBusinessDataColumns(taskTypeId, _config);
					//	_this.fireTestEvent();
						
						var tempList = _this.$scope.lmService.getBusinessDataColumns(taskTypeId);
						var selectedBusinessColumns = _config.params.businessSelectedColumns;
						
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tempList").replace("{1}",JSON.stringify(tempList)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "selectedBusinessColumns").replace("{1}",JSON.stringify(selectedBusinessColumns)));
						_config.params.businessSelectedColumns = [];
						_config.params.businessNonSelectedColumns = [];
						if(tempList != null){
							var j=0;
							var k=0;
							for(var i = 0 ; i < tempList.length; i++){
								if(selectedBusinessColumns.indexOf(tempList[i]) != -1){
									_config.params.businessSelectedColumns[j++] = tempList[i];
								}
								else{							
									_config.params.businessNonSelectedColumns[k++] = tempList[i];
								}
							}
						}
						else{
							_config.params.businessSelectedColumns = {};
						}
						
					}
					else{
						_config.params.businessSelectedColumns = {};
					}
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "businessSelectedColumns").replace("{1}",JSON.stringify(_config.params.businessSelectedColumns)));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "businessNonSelectedColumns").replace("{1}",JSON.stringify(_config.params.businessNonSelectedColumns)));
				}, function(response,status, headers, config,scope) {
						//Need to add error handling code
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_INDEX_FIELDS_GET.url).replace("{1}", JSON.stringify(response)));
				},"","",null,taskTypeId);
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getBusinessDataColumnsForLM()"));
			};
			
			this.$scope.config.getTypeNames = function(config){
				_this.$scope.loadTypeNames(config);
			};
			
			//-------------------------- End Configure Columns ---------------------------
			
			
			this.$scope.getProcessChildren = function(parentInstanceId, source,uuid) {
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getProcessChildren()"));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "parentInstanceId").replace("{1}",JSON.stringify(parentInstanceId)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
				
				
				var jsonData = {
						 "instanceId": parentInstanceId
				};
				_this.$scope.parentProcessInstanceId = parentInstanceId;
				
				_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.PROCESS_CHILD_INSTANCES_GET.url));
			    this.restClient.invoke(
			        REST_URLS.PROCESS_CHILD_INSTANCES_GET,
			        function(response, status, headers, config, scope) {

			        	_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.PROCESS_CHILD_INSTANCES_GET.url).replace("{1}", JSON.stringify(response)));
			        	
			        	var childProcessInstances = response.referenceProcessInstanceList.instances
			        	var newGridRows = new Array();
			        	var cachedGridRows = scope.lmService.getCachedGridRows(PLMSourceConstants.PLM_PROCESSTYPE,uuid);
			        	for(var key in cachedGridRows){
			        		if(cachedGridRows.hasOwnProperty(key)){
			        			var elem = cachedGridRows[key];
			        			if(elem.parentInstanceId != parentInstanceId){
									newGridRows.push(elem);
								}
			        			var parent = elem;
			        			if(elem.instanceId==parentInstanceId){
									parent._collapsed=false;
									if(typeof childProcessInstances=="undefined"){
										parent._collapsed=null;
									}
									for (var childElem in childProcessInstances){
										if(childProcessInstances.hasOwnProperty(childElem)){
											if(typeof parent.indent =="undefined"){
												parent.indent=0
											}
											var row = childProcessInstances[childElem];
											row.indent=parent.indent+1;
											row._collapsed=true;
											newGridRows.push(row);
											
										}								
									}
								}
			        		}
			        	}
			        	cachedGridRows=newGridRows;
			        	_this.$scope.plmGridRows = JSON.stringify(cachedGridRows);
				        if (typeof _this.$scope.lmService != "undefined") {
				        	_this.$scope.lmService.addCachedGridRows(PLMSourceConstants.PLM_PROCESSTYPE, cachedGridRows, uuid);
				        }
				        _this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.PLM_LOADED+"_"+uuid).replace("{1}",JSON.stringify(_this.$scope.plmGridRows)));
				        _this.eventBus.fireEvent(EventConstants.PLM_LOADED+"_"+uuid, _this.$scope.plmGridRows);
			        },
			        function() {}, "",
			        jsonData, _this.$scope);
			    _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getProcessChildren()"));
			};
			
			
			this.$scope.loadAllTaskName=function(){
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadAllTaskName()"));
				var pathparam = "1,2";
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pathparam").replace("{1}",JSON.stringify(pathparam)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CANDYBARS_GET.url));
				_this.restClient.invoke(REST_URLS.CANDYBARS_GET, function(response) {
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.CANDYBARS_GET.url).replace("{1}", JSON.stringify(response)));
					if(response){
						if(response.taskTypeCandybars != undefined){
							_this.$scope.config.taskLabelToIdMap = {};
							_this.$scope.config.taskNameToIdMap = {};
							_this.$scope.config.taskNamesArray = [];
							var taskTypeCandybars = response.taskTypeCandybars;
							for(var i=0;i<taskTypeCandybars.length;i++){
								_this.$scope.config.taskLabelToIdMap[taskTypeCandybars[i].candybarType.taskTypeName + "(" + taskTypeCandybars[i].candybarType.taskAppName + ")"] = taskTypeCandybars[i].candybarType.taskTypeID ;
								_this.$scope.config.taskNameToIdMap[taskTypeCandybars[i].candybarType.taskTypeName + "(" + taskTypeCandybars[i].candybarType.taskAppName + ")"] = taskTypeCandybars[i].candybarType.taskTypeName ;
							}
						}
						if(response.processTypeCandybars != undefined){
							_this.$scope.config.processNamesToIdMap = {};
							var processTypeCandybars = response.processTypeCandybars;
							for(var i=0;i<processTypeCandybars.length;i++){
								_this.$scope.config.processNamesToIdMap[processTypeCandybars[i].candybarType.processKey] = processTypeCandybars[i].candybarType.processKey ;
							}
						}
						
						if(_this.$scope.config.taskLabelToIdMap){
							_this.$scope.config.allTaskNames = Object.keys(_this.$scope.config.taskLabelToIdMap);
						}
						if(_this.$scope.config.processNamesToIdMap){
							_this.$scope.config.allProcessNames = Object.keys(_this.$scope.config.processNamesToIdMap);
						}
					}else{
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.TASKNAME_FETCH_ERROR_MESSAGE,"source":_this.$scope.instance});
					}
				},function(response){
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.CANDYBARS_GET.url).replace("{1}", JSON.stringify(response)));
					_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.CANDYBARS_GET.url,"source":_this.$scope.instance});
				},"","","",pathparam);
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","loadAllTaskName()"));
			};
			
			this.$scope.loadTypeNames = function(config){	
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadTypeNames()"));
				var pathparam = CANDYBARTYPE_CONSTANTS.ALL_TYPES;
				switch(config.params.type){
					case LIST_MANAGEMENT_CONSTANT.PLM_TABLE:
						pathparam = CANDYBARTYPE_CONSTANTS.PROCESSTYPE;
						break;
					case LIST_MANAGEMENT_CONSTANT.TLM_TABLE:
						pathparam = CANDYBARTYPE_CONSTANTS.TASKTYPE;
						break;
					case LIST_MANAGEMENT_CONSTANT.CLM_TABLE:
						pathparam = CANDYBARTYPE_CONSTANTS.CASETYPE;
						break;
					case "inbox":
						return;
				}
				_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pathparam").replace("{1}",JSON.stringify(pathparam)));
				_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CANDYBARS_GET.url));
				_this.restClient.invoke(REST_URLS.CANDYBARS_GET, function(response) {
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.CANDYBARS_GET.url).replace("{1}", JSON.stringify(response)));
					if(response){
						if(response.taskTypeCandybars != undefined){
							config.taskLabelToIdMap = {};
							config.taskNameToIdMap = {};
							config.taskNamesArray = [];
							var taskTypeCandybars = response.taskTypeCandybars;
							for(var i=0;i<taskTypeCandybars.length;i++){
								config.taskLabelToIdMap[taskTypeCandybars[i].candybarType.taskTypeName + "(" + taskTypeCandybars[i].candybarType.taskAppName + ")"] = taskTypeCandybars[i].candybarType.taskTypeID ;
								config.taskNameToIdMap[taskTypeCandybars[i].candybarType.taskTypeName + "(" + taskTypeCandybars[i].candybarType.taskAppName + ")"] = taskTypeCandybars[i].candybarType.taskTypeName ;
							}
							config.allTaskNames = Object.keys(config.taskLabelToIdMap);
						}
						if(response.processTypeCandybars != undefined){
							config.processNamesToIdMap = {};
							var processTypeCandybars = response.processTypeCandybars;
							for(var i=0;i<processTypeCandybars.length;i++){
								config.processNamesToIdMap[processTypeCandybars[i].candybarType.processKey] = processTypeCandybars[i].candybarType.processKey ;
							}
							config.allProcessNames = Object.keys(config.processNamesToIdMap);
						}
						if(response.caseTypeCandybars != undefined){
							config.caseNamesToIdMap = {};
							var caseTypeCandybars = response.caseTypeCandybars;
							for(var i=0;i<caseTypeCandybars.length;i++){
								config.caseNamesToIdMap[caseTypeCandybars[i].candybarType.caseTypeName + "(" + caseTypeCandybars[i].candybarType.caseAppName +")"] = caseTypeCandybars[i].candybarType.caseTypeID;
							}
							config.allCaseNames = Object.keys(config.caseNamesToIdMap);
						}
					}else{
						_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.TASKNAME_FETCH_ERROR_MESSAGE,"source":_this.$scope.instance});
					}
				},function(response){
					_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.CANDYBARS_GET.url).replace("{1}", JSON.stringify(response)));
					_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message": MessageConstants.RESTCALL_ERROR + REST_URLS.CANDYBARS_GET.url,"source":_this.$scope.instance});
				},"","","",pathparam);
				
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","loadTypeNames()"));
			};
			
			//=================================================================Case functions====================================================
			/**
			 * Get case instances
			 * @param jsonData
			 * @param URLObj
			 * @param source
			 */
			this.$scope.getCaseInstances = function(jsonData, URLObj, source){
				_this.$scope.restClient.invoke(URLObj, function(response,status, headers, config,scope) {
					_this.$scope.updateCLMTable(response, source, jsonData);
				}, function(response,status, headers, config,$scope) {
					console.debug("TaskUtil:CORE\t"+LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.CASE_LIST_POST.url).replace("{1}", JSON.stringify(response)));
					$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.CASE_LIST_POST.url,"source":_this.$scope.instance});
				},[{"name":"caseId","value":_this.$scope.selectedCaseTypeId}],jsonData,_this.$scope);
			};
			
			this.$scope.updateCLMTable = function(response, source, payload){
				var isSearch;
				if(typeof isSearch=="undefined"){
					isSearch=false;
				}
				//update case source
				_this.$scope.caseSource = source;
				
				//update pagination details
				if(_this.$scope.lmService.tlmPaginationCache[source]){
					//update gadget config(used by pagination)
					_this.$scope.config.params.additionalProperties.postData["pageNum"] = payload["pageNum"];
					_this.$scope.config.params.additionalProperties.postData["pageSize"] = payload["pageSize"];
					
					//update pagination cache
					_this.$scope.lmService.tlmPaginationCache[source]["pageNumber"] = payload["pageNum"];
					_this.$scope.lmService.tlmPaginationCache[source]["pageSize"] = payload["pageSize"];
				}
				
				jQuery(".cb-loader-img").hide();
				
				var caseList = {};
				if(response && response.cases){
					caseList=response.cases;
					if( caseList && Object.prototype.toString.call( caseList ) != '[object Array]' ) {
						caseList = new Array();
						caseList.push(response.cases);
					}
				}else{
					caseList ={};
				}
				
				//Change priority and status
				for(var i in caseList){
					if(caseList.hasOwnProperty(i)){
					var caseInstance = caseList[i];
					if(caseInstance.additionalProperties.priority != null){
						var priority = caseInstance.additionalProperties.priority.displayValue;
						caseInstance["priority"] = priority;
					}else
						caseInstance["priority"] = "";
					if(caseInstance.additionalProperties.status != null){
						var status = caseInstance.additionalProperties.status.displayValue;
						caseInstance["status"] = status.toLowerCase();
					}else
						caseInstance["status"] = "";
					caseList[i] = caseInstance;
					}
				}
				
				var caseGridRows = [];
				for(var i in caseList){
					if(caseList.hasOwnProperty(i)){
						var row = {};
						row=setCaseDataForTreeGrid(row,caseList[i],_this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CUURENT_USER_ID),source);			
						row.showChildren=false;
						row.indent=0;//added
						row._collapsed=true;
						row.isSearch=isSearch;
						//row.caseTypeID = caseList[i].additionalProperties.objectId;
						row.caseTypeName = _this.$scope.selectedCaseTypeName;
						if(row.status != null)
							row.status = row.status.toLowerCase();
						else
							row.status = "";
						caseGridRows.push(row);
					}
				}
				if(typeof _this.$scope.lmService!="undefined"){
					_this.$scope.lmService.updateOriginalTaskGridRows(caseGridRows);
				}
				var originalGridRows = caseGridRows;
				var caseGridRows = JSON.stringify(caseGridRows);
				var originalTaskList = response.cases;
				_this.$scope.totalRecords = response.totalRecords;
				var tlmSearchDialog= null;
				_this.$scope.lmService.addCachedGridRows(source,originalGridRows, _this.$scope.selectedCaseTypeId);
				switch(source){
				case CLMSourceConstants.CLM_CASETYPE:
					_this.$scope.lmService.setCBOpened(CLMSourceConstants.CLM_CASETYPE, _this.$scope.selectedCaseTypeId);
					break;
				case CLMSourceConstants.KL_CASETYPE:
					break;
				}
				_this.$scope.eventBus.fireEvent(EventConstants.CLM_LOADED+"_"+_this.uuid,caseGridRows,source);
			};
			/**
			 * Apply CLM custom search
			 * @param event
			 */
			this.$scope.executeCLMCustomSearch = function(keyCode,uuid,source,pageNum){
				if(keyCode == 13){
					_this.$scope.executeCLMSearch(uuid,source,pageNum);
				}
			};
			/**
			 * Apply CLM Custom search
			 * @param uuid
			 * @param isCustomSearch
			 * @param source
			 * @param pageNum
			 * @param pageSize
			 */
			this.$scope.executeCLMSearch=function(uuid,source,pageNum){
				var scope=_this.$scope;
				scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","executeCLMSearch"));
				var pageSize = scope.lmService.tlmPaginationCache[source].pageSize;
				//update pagination
				if(_this.$scope.config.params.additionalProperties.postData["pageSize"]){
					pageSize = scope.config.params.additionalProperties.postData["pageSize"];
					scope.lmService.tlmPaginationCache[source].pageSize = pageSize;
				};	
				scope.logger.debug("pageSize="+pageSize);
				scope.lmService.tlmPaginationCache[source].pageNumber = 1;
											
				var searchValue =jQuery("#search-text-lm-"+uuid).val();
				//check empty validation
				if(searchValue.trim() == "" && searchValue.length>0){
					jQuery("#search-text-lm-"+uuid).val("");
					return;
				}
				//check custom search /saved search applied validation
				if(searchValue == PlaceholderConstants.CUSTOM_SEARCH_PLACEHOLDER){
					return;
				}
				scope.customSearchValue = searchValue;
				var caseTypeId = scope.config.params.typeId;
				if(source === TLMSourceConstants.KL_TASKTYPE){
					var searchTerms = [];
					var searchQueryJson = JSON.stringify(searchQuery);
					scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", "REST FOR KEYLINKS"));
					invokeRESTForKeyLinks(this.restClient,this.scope,searchQueryJson,function(response,source){
						scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", "REST FOR KEYLINKS").replace("{1}", JSON.stringify(response)));
					},source,taskTypeId,scope.keyLinkSavedSearchId);
				}else if(source == CLMSourceConstants.CLM_CASETYPE){
					scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", "REST FOR CASE LIST"));
					scope.getCaseList(caseTypeId, 0, pageNum, pageSize, source, null, null);
				}else if(source == CLMSourceConstants.CLM_CUSTOM_SEARCH){
					scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", "REST FOR CASE LIST"));
					scope.getCaseList(caseTypeId, 0, pageNum, pageSize, source, scope.customSearchValue, null);
				}
				scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","executeCLMSearch"));
			};
			
			/**
			 * Get all case saved searches
			 * @param caseTypeId
			 * @param element
			 */
			this.$scope.fetchCaseSavedSearches = function(caseTypeId, element){
				var isVisible = jQuery(element).closest(".lm-container").find(".tlm-search").is(":visible");
				if(!caseTypeId){
					caseTypeId = _this.$scope.config.params.typeId;
				}
				//get all case saved searches if saved search modal is not visible
				if(!isVisible){
					_this.$scope.restClient.invoke(REST_URLS.GET_CASE_KEYLINKS_METADATA,function(response,status,headers,config,$scope){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.GET_CASE_KEYLINKS_METADATA.url).replace("{1}",JSON.stringify(response)));
						if(!response.recordCount){
							var currentSavedSearches=[];
							currentSavedSearches.push(response.caseSavedSearches);
						}else{
							var currentSavedSearches=response.caseSavedSearches;
						}
						var visibleToMe=[];
						var visibleToEveryOne=[];
						var visibleToSpecificUsers=[];
						var visibleToSpecificTeams=[];
						var visibleToSpecificRoles=[];
						for(var i in currentSavedSearches){
							if(currentSavedSearches.hasOwnProperty(i)){
								switch(currentSavedSearches[i].visibility){
									case CASE_SAVED_SEARCHES_VISIBILITY.ME:
										visibleToMe.push(currentSavedSearches[i]);
										break;
									case CASE_SAVED_SEARCHES_VISIBILITY.EVERYONE:
										visibleToEveryOne.push(currentSavedSearches[i]);
										break;
									case CASE_SAVED_SEARCHES_VISIBILITY.SPECIFIC_USERS:
										visibleToSpecificUsers.push(currentSavedSearches[i]);
										break;
									case CASE_SAVED_SEARCHES_VISIBILITY.SPECIFIC_ROLES:
										visibleToSpecificRoles.push(currentSavedSearches[i]);
										break;
									case CASE_SAVED_SEARCHES_VISIBILITY.SPECIFIC_TEAMS:
										visibleToSpecificTeams.push(currentSavedSearches[i]);
										break;
									}
								}
						}
						_this.$scope.caseSavedSearches = {
								"visibleToMe":visibleToMe,
								"visibleToEveryOne":visibleToEveryOne,
								"visibleToSpecificUsers":visibleToSpecificUsers,
								"visibleToSpecificTeams":visibleToSpecificTeams,
								"visibleToSpecificRoles":visibleToSpecificRoles
						};
						
						},function(response,status,headers,config,$scope){
							_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.GET_CASE_KEYLINKS_METADATA.url).replace("{1}",JSON.stringify(response)));
							_this.$scope.currentSavedSearches=[];
						},"","",_this.$scope,caseTypeId);
				}
			};
			
			/**
			 * Apply case saved search
			 */
			this.$scope.executeCaseSavedSearch = function(){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","executeCaseSavedSearch"));
				var caseTypeId = _this.$scope.selectedCaseTypeId;
				jQuery("#search-text-tlm-"+caseTypeId+"-"+"CLM_CASETYPE").closest(".tlm-container").find(".search-text-tlm").val(MessageConstants.SAVED_SEARCH_PLACEHOLDER);
				
				var searchSelect = document.getElementById("savedSearch-selection-" + _this.uuid);
				var searchId = searchSelect.options[searchSelect.selectedIndex].value;
				_this.$scope.caseSavedSearchId = searchId;
				_this.$scope.logger.debug("searchID="+searchId);
				_this.$scope.keyLinkSavedSearchId = searchId;
				var source = CLMSourceConstants.KL_CASETYPE;
				//update pagination
				_this.$scope.config.params.additionalProperties.postData["pageNum"] = 1;	//only update pageNumber
				_this.$scope.lmService.tlmPaginationCache[source]["pageNumber"] = _this.$scope.config.params.additionalProperties.postData["pageNum"];
				
				var pageSize = 10;
				if(_this.$scope.config.params.additionalProperties.postData["pageSize"]){
					pageSize = _this.$scope.config.params.additionalProperties.postData["pageSize"];
					_this.$scope.lmService.tlmPaginationCache[source]["pageSize"] = pageSize;
				}
				_this.$scope.getCaseList(caseTypeId, 0, 1, pageSize, source, null, _this.$scope.caseSavedSearchId);
				//hide the panel
				jQuery("#tlm-search-panel-"+_this.uuid).slideToggle("fast");
				//update search box
				jQuery("#search-text-lm-"+_this.uuid).val(PlaceholderConstants.CUSTOM_SEARCH_PLACEHOLDER);
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","executeCaseSavedSearch"));
			};
			
			/**
			 * Get All Case Columns
			 */
			this.$scope.getCaseColumns = function(){
				var caseTypeId = _this.$scope.config.params.typeId;
				_this.$scope.restClient.invoke(REST_URLS.CASE_COLUMNS_GET, function(response){
					var caseColumns = response.caseColumns;
					var caseColumnNames = [];
					for(var i in caseColumns){
						if(caseColumns.hasOwnProperty(i)){
							caseColumnNames.push(caseColumns[i].content? caseColumns[i].content.toUpperCase() : null);
						}
					}
					var caseColumnsNotSelected = [];
					var caseColumnsSelected = [];
					var clmDefaultViewColumns = _this.$scope.caseService.getCLMSelectedColumns(caseTypeId);
					if(!clmDefaultViewColumns){
						clmDefaultViewColumns = _this.$scope.caseService.getDefaultViewColumns(caseTypeId);
					}
					for(var i in caseColumnNames){
						if(caseColumnNames.hasOwnProperty(i)){
							var column = caseColumnNames[i];
							if(clmDefaultViewColumns.indexOf(column) < 0){
								if(caseColumnsNotSelected.indexOf(column) < 0){
									caseColumnsNotSelected.push(column);
								}
							}else{
								if(caseColumnsSelected.indexOf(column) < 0){
									caseColumnsSelected[clmDefaultViewColumns.indexOf(column)]=column;
								}
									
							}
						}
					}
					if(caseColumnsSelected[1] == undefined){
						caseColumnsSelected[1] = "CASE_NUMBER";
					}
					_this.$scope.caseService.setColumnConfigForCase(true);
					_this.$scope.caseService.setCLMSelectedColumns(caseTypeId,caseColumnsSelected);
					_this.$scope.caseService.setCLMNotSelectedColumns(caseTypeId,caseColumnsNotSelected);
					_this.$scope.caseService.setGlobalCaseType(caseTypeId);
					_this.$scope.eventBus.fireEvent(EventConstants.SHOW_CLM_COLUMN_CONFIG,_this.$scope.selectedCaseTypeId,_this.$scope);
				},function(response){
					
				},null,null,null,caseTypeId);
			};
			
			/**
			 * Save column selections from configure column modal
			 */
			this.$scope.saveCLMColumnSelections=function(columnSelections, source){
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","saveCLMColumnSelections")+",\tParams: source="+source);
				//Keep Status and CaseID as first two columns
				var index = columnSelections.indexOf("CASE_NUMBER");
				if(index > -1){
					columnSelections.splice(index,1);
				}
				columnSelections.unshift("CASE_NUMBER");
				var index = columnSelections.indexOf("STATUS");
				if(index > -1){
					columnSelections.splice(index,1);
				}
				columnSelections.unshift("STATUS");			
				
				_this.$scope.caseService.setCLMSelectedColumns(_this.$scope.selectedCaseTypeId, columnSelections);
				//update current gadget
				_this.$scope.config.params.selectedColumns = _this.$scope.caseService.getCLMSelectedColumns(_this.$scope.selectedCaseTypeId);
				var clmDefaultViewColumns = JSON.stringify(_this.$scope.caseService.getCLMSelectedColumns());
				var userPreferences = new Object();
				userPreferences["clmDefaultViewColumns"] = clmDefaultViewColumns;
				_this.$scope.sharedService.updateUserPreference("clmDefaultViewColumns", clmDefaultViewColumns, "sbpmPreferences");
				_this.$scope.eventBus.fireEvent(EventConstants.LOAD_CASE_INSTANCES+"_"+_this.uuid,_this.$scope.selectedCaseTypeId,_this.$scope.caseSource);
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","saveCLMColumnSelections"));
			};
			
			this.$scope.invokeBulkCaseAction = function(params){
				var scope = _this.$scope;
				scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","invokeBulkActionCallback"));
				scope.logger.debug(params);
				if(params){
					var pathParams;
					
					if(params.actionType == CASE_ACTION_CONSTANTS.BULK_ACTION_CLAIM){
						pathParams= "claim/" + params.caseTypeId + "/-1";
					}else if(params.actionType == CASE_ACTION_CONSTANTS.BULK_ACTION_ASSIGNED_TO){
						pathParams = "assignTo/" + params.caseTypeId + "/" + params.userId;
					}else{
						scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.BULK_ACTION_WITHOUT_TYPE_ERROR_MESSAGE,"source":scope.instance});
						scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","invokeBulkActionCallback"));
						return;
					}
					
					var data = {};
					data.caseColumns = [];
					for(var i=0; i<params.caseIds.length;i++){
						data.caseColumns.push({
							"typeAttribute" : params.caseTypeId,
							"content": params.caseIds[i]
						});
					}
					scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CASE_BULK_ACTION.url));
					scope.restClient.invoke(REST_URLS.CASE_BULK_ACTION,function(response,status,headers,config){
						scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.CASE_BULK_ACTION.url).replace("{1}", JSON.stringify(response)));
						var message = "Bulk action : " + params.actionType + " succeed for : ";
						scope.logger.debug("message="+message);
						var successIdList = [];
						if(response && response.caseColumns && response.caseColumns.constructor == Array){
							for(var i=0;i<response.caseColumns.length;i++){
								if(response.caseColumns[i].description == "Success"){
									successIdList.push(response.caseColumns[i].id);
								}
							}
						}else if(response && response.caseColumns && response.caseColumns.constructor == Object){
							if(response.caseColumns.description == "Success"){
								successIdList = params.caseIds;
							}
						}
						
						scope.eventBus.fireEvent(NotificationConstants.SUCCESS,message + successIdList);
					},function(response,status,headers,config){
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.CASE_BULK_ACTION.url).replace("{1}", JSON.stringify(response)));
						scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.CASE_BULK_ACTION.url,"source":scope.instance});
					},"",data,scope,pathParams);
				}else{
					scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.BULK_ACTION_ERROR_MESSAGE,"source":scope.instance});
				}
				scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","invokeBulkActionCallback"));
			};
			//==========================================================End Case functions====================================================
	       } catch(exception){
	    	   console.error("Gadget Exception in defineScope block of instanceListManagement_0EC66CE8_FFD7_1033_8C36_1_Controller: "+exception);
	       }  
       },
});
/*
* Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
*/
instanceListManagement_0EC66CE8_FFD7_1033_8C36_1_Controller.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','config','ListManagementService','PermissionService', 
                                                                      'LocalizationService', 'ProcessService', 'RootService','GadgetService','UtilService','SharedService','PeoplePickerService','PartialsLoaderService','CaseService','CaseLookupService'];