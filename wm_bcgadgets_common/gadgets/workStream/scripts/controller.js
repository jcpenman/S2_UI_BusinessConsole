// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
* workStream
* 
* This function provides an AngularJS Controller for the gadget. It should contain the business logic to control the flow of the data in the gadget. 
* Refer to https://docs.angularjs.org/guide/controller
*/
     var workStream_0EC66CEA_FFD7_1033_A752_1_Controller = BaseController.extend({
       
       /** Constructor function to handle the initialization of the controller. 
       */
       init : function($scope, restClient,eventBus,$log,config,PermissionService,GadgetService,ProcessService, TLMService, CaseService, RootService,SharedService,LocalizationService,UtilService,AppspaceUtility) {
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
		      		//angular.extend(config.params,$routeParams);
		      		$scope.config=config;
		      		$scope.panelSubHeaderText = "";
		      		$scope.workStreamHeader = HeaderConstants.WORK_STREAM_HEADER;
		      		$scope.tlmService=TLMService;
		      		$scope.rootService=RootService;
		      		$scope.processService=ProcessService;
		      		$scope.caseService = CaseService;
		      		$scope.sharedService = SharedService;
		      		$scope.utilService = UtilService;
		      		$scope.selectedBadges = [];
		      		$scope.canStartCase = [];
		      		$scope.permissionService=PermissionService;
		      		$scope.selectedPLMBadges = [];
		      		$scope.gadgetService = GadgetService;
		      		this.$scope.appspaceUtility = AppspaceUtility;
					$scope.showWorkStreamLoadMore = false;
					$scope.showWHNLoader = false;  
		      		$scope.showMore = false;
		      		$scope.searchResultsLabel = "";
		      		$scope.candybarIndex = new Object();
					$scope.$log = $log;  
		      		this.$scope.instance = "workStream_0EC66CEA_FFD7_1033_A752_1_Controller";
		      		$scope.logger = $scope.$log.getInstance(this.$scope.instance, $scope.sharedService.getLogLevel());
		      		$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
		      		
		      		$scope.LHSDatatoShow = CANDYBARTYPE_CONSTANTS.ALL_TYPES;
		      		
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
		    		
		    		$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));	
	              
           }catch(exception){
        	   console.error("Gadget Exception in init block of workStream_0EC66CEA_FFD7_1033_A752_1_Controller: "+exception);
           }
              
       },
       
       defineListeners:function(){
    	   	var _this = this;
			_this._super();
			_this.eventBus.addEventListener(EventConstants.PIN_LIST_UPDATE,_this._handleEvents.bind(_this));
			_this.eventBus.addEventListener(EventConstants.GLOBAL_PERMISSION_LOADED,_this._handleEvents.bind(_this));
			_this.eventBus.addEventListener(EventConstants.REFRESH_PLM_GADGET_ON_CLOSE,_this._handleEvents.bind(_this));
			_this.eventBus.addEventListener(EventConstants.REFRESH_TLM_FOR_KEYLINKS,_this._handleEvents.bind(_this));
			_this.eventBus.addEventListener(EventConstants.LM_CUSTOM_SEARCH,_this._handleEvents.bind(_this));
       },
       
       destroy : function(event) {
	   		var _this = this;
			_this.eventBus.removeEventListener(EventConstants.PIN_LIST_UPDATE);
			_this.eventBus.removeEventListener(EventConstants.GLOBAL_PERMISSION_LOADED);
			_this.eventBus.removeEventListener(EventConstants.REFRESH_PLM_GADGET_ON_CLOSE);
			_this.eventBus.removeEventListener(EventConstants.REFRESH_TLM_FOR_KEYLINKS,_this._handleEvents.bind(_this));
			_this.eventBus.removeEventListener(EventConstants.LM_CUSTOM_SEARCH,_this._handleEvents.bind(_this));
       },
       
       _handleEvents:function(eventType,payload,context){
	   		var _this = this;
			switch(eventType){
				case EventConstants.PIN_LIST_UPDATE:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.PIN_LIST_UPDATE));
					_this.$scope.updatePinList(payload,context);
					break;
				case EventConstants.GLOBAL_PERMISSION_LOADED:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.GLOBAL_PERMISSION_LOADED));
					_this.$scope.canCreateGroupTask = _this.$scope.permissionService.globalPermissions.createGroupTaskPrivilege;
					_this.$scope.canCreateGroupTaskTemplatePrivilege=_this.$scope.permissionService.globalPermissions.createGroupTaskTemplatePrivilege;
					_this.$scope.getWhnPageSize(false);
					if(Object.keys(_this.$scope.sharedService.userPreferences).length > 0){
						_this.$scope.initWorkStreamTypesSelection();
					}else{
						_this.eventBus.addEventListener(EventConstants.USER_PREFERENCES_LOADED,function(){
							_this.$scope.initWorkStreamTypesSelection();
						});
					}
					break;
				case EventConstants.REFRESH_PLM_GADGET_ON_CLOSE:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.REFRESH_PLM_GADGET_ON_CLOSE));
		 	 	 	_this.$scope.getProcessModelKeyLinks(payload.pKey);
					break;
				case EventConstants.REFRESH_TLM_FOR_KEYLINKS:
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}",EventConstants.REFRESH_TLM_FOR_KEYLINKS));
					_this.$scope.refreshTLMForKeyLinksSuccessCallback(payload.taskType,payload.savedSearchID,payload.source,payload.pageNumber,payload.pageSize,payload.uuid);
					break;
				case EventConstants.LM_CUSTOM_SEARCH:
					switch(payload.type){
					case LIST_MANAGEMENT_CONSTANT.PLM_TABLE:
						//update the badges -fix for SBP-2716
						if(payload.uuid){//for identifying candybar
							var candybarIndex = _this.$scope.candybarIndex[payload.uuid];
							if(candybarIndex>=0 && _this.$scope.selectedPLMBadges && _this.$scope.utilService.isDefined(_this.$scope.selectedPLMBadges[candybarIndex])){
								if(_this.$scope.utilService.isDefined(payload.badgeType)){
									switch(payload.badgeType){
									case '1':
										_this.$scope.selectedPLMBadges[candybarIndex] = PLM_INSTANCE_STATUS_CONSTATNTS.RUNNING;
										break;
									case '4':
										_this.$scope.selectedPLMBadges[candybarIndex] = PLM_INSTANCE_STATUS_CONSTATNTS.FAILED;
										break;
									case '16':
										_this.$scope.selectedPLMBadges[candybarIndex] = PLM_INSTANCE_STATUS_CONSTATNTS.OTHERS;
										break;
									case '2':
										_this.$scope.selectedPLMBadges[candybarIndex] = PLM_INSTANCE_STATUS_CONSTATNTS.COMPLETED;
										break;
									case '-1':
										_this.$scope.selectedPLMBadges[candybarIndex] = PLM_INSTANCE_STATUS_CONSTATNTS.ALL;
										break;
									case '':
										_this.$scope.selectedPLMBadges[candybarIndex] = '';
										break;
									}
								}
							}
						}
						break;
					}
					break;
			}
       },
       
       defineScope : function() {
	       try{
		   		var _this = this;
				
				this.$scope.validateConfig = function(config){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", LOGGER_CONSTANTS.METHOD_VALIDATE_CONFIG));
					return true;
				};
				
				this.$scope.findEffectiveLength = function(){
					var scope=_this.$scope;
					var effectiveLength = scope.selectedKLs.length;
					for(var i = 0 ; i < scope.selectedKLs.length; i++){
						if(scope.selectedKLs[i] == "-1")
							effectiveLength = effectiveLength - 1;
					}
					return effectiveLength;
				};
				
				this.$scope.findDuplicate=function checkIfArrayHasDuplicate(myArray){
					var scope=_this.$scope;
					var  isDup=false;
					for (var i = 0; i < myArray.length; i++){
						if(!(myArray[i]=='' || myArray[i]=='-1')){
							for (var j = i+1; j < myArray.length; j++){
								if (i != j){
									if (myArray[i] == myArray[j]){
										isDup=true;
										break;
									}
								}
							}
						}
					}
					return isDup;
				};
				
				this.$scope.validateDuplicateKeyLinkForCase = function(keyLink,inx){
					var scope=_this.$scope;
					var dup = jQuery.inArray(keyLink.name + "-" + (keyLink.isSelected?1:0), scope.selectedKLs);
					if(dup==-1){
						scope.logger.debug("Selected keylink is not duplicate");
						scope.selectedKLs[inx] = keyLink.name + "-" + (keyLink.isSelected?1:0);
						scope.dupKeyErrorMsg = false;				

						var effectiveLength = scope.findEffectiveLength();
						
						if(scope.originalKLs.length != effectiveLength)
							scope.disableSave = false;
						else{
							if(scope.originalKLs.length == 0 && effectiveLength == 0){
								scope.disableSave = true;
							}
							else{						
								for(var i = 0 ; i < scope.originalKLs.length; i++){
									if(scope.selectedKLs[i] != scope.originalKLs[i]){
										scope.disableSave = false;
										break;
									}
									scope.disableSave = true;
								}
							}
							
						}
						
						if(scope.findDuplicate(scope.selectedKLs)){
							scope.dupKeyErrorMsg = true;
							scope.disableSave = true;
						}
					}else{
						if(scope.selectedKLs[dup] !=-1){
							scope.selectedKLs[inx] = keyLink.name + "-" + (keyLink.isSelected?1:0);
							scope.dupKeyErrorMsg = keyLink.isSelected;
							scope.disableSave = true;
						}else{
							scope.selectedKLs[inx] = keyLink.name + "-" + (keyLink.isSelected?1:0);
							scope.dupKeyErrorMsg = false;
							
							var count = 0 ;
							for(var i = 0 ; i < scope.selectedKLs.length; i++){
								if(scope.selectedKLs[i] == "-1"){
									count = count + 1;
								}
							}
							
							var effectiveLength = scope.findEffectiveLength();
							
							if(count == scope.selectedKLs.length && effectiveLength == scope.originalKLs.length)
								scope.disableSave = true;
							else
								scope.disableSave = false;
							
							if(scope.findDuplicate(scope.selectedKLs)){
								scope.dupKeyErrorMsg = true;
								scope.disableSave = true;
							}
						}
					}
				};

				
				this.$scope.getWhnPageSize = function(refreshData, loadMore){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getWhnPageSize"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "refreshData").replace("{1}",refreshData));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "loadMore").replace("{1}",loadMore));
					_this.$scope.whnPageSize = 0;
					if(_this.$scope.whnPageNumber == undefined){
						_this.$scope.whnPageNumber =1;
					}
					
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_WHN_PAGE_SIZE.url));
					_this.restClient.invoke(REST_URLS.GET_WHN_PAGE_SIZE,function(pageResponse){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_WHN_PAGE_SIZE.url).replace("{1}", JSON.stringify(pageResponse)));
						_this.$scope.whnPageSize = pageResponse.whnPageSize[0];
						_this.$scope.getProcessTasksData(refreshData, loadMore);
					},function(pageResponse,status, headers, config,$scope){
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_WHN_PAGE_SIZE.url).replace("{1}", JSON.stringify(pageResponse)));						
						_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message": MessageConstants.RESTCALL_ERROR  + REST_URLS.GET_WHN_PAGE_SIZE.url,"source":_this.$scope.instance});
					});
				};
				
				this.$scope.getProcessTasksData = function(refreshData, loadMore) {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getProcessTasksData"));
					if(_this.$scope.tasksData  == undefined){
						_this.$scope.tasksData = [];
					}
					
					var processTasksURL= REST_URLS.CANDYBARS_GET;
					
					var pathParam = _this.$scope.LHSDatatoShow + "/"+ _this.$scope.whnPageNumber +"/"+ _this.$scope.whnPageSize;
					
					if(_this.$scope.globalSearchKeyword && _this.$scope.globalSearchKeyword!=''){
						pathParam += "/" + _this.$scope.globalSearchKeyword;
					}
					var parameters = [];
					parameters.push({"name":"excludeHiddenTypes","value":true});
					if(refreshData && refreshData == true){
						var parameter = {name:"refreshData",value:true};
						parameters[parameters.length] = parameter;
					}
					_this.$scope.showWHNLoader = true;
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", processTasksURL.url));
					_this.restClient.invoke(processTasksURL, function(response) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", processTasksURL.url).replace("{1}", JSON.stringify(response)));
						if(response.message && response.message!=""){
							_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":response.message,"source":_this.$scope.instance});
						}
						
						if(!loadMore){
							_this.$scope.processTasksData=[];
							_this.$scope.tasksData = [];
							_this.$scope.caseData = [];
						}
						
						if(jQuery.isEmptyObject(response) || (response.processTypeCandybars == undefined && response.taskTypeCandybars == undefined && response.caseTypeCandybars == undefined)){
							_this.$scope.processTasksData=[];
							_this.$scope.tasksData = [];
							_this.$scope.caseData = [];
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
							_this.$scope.showMore = false;
						}else {
							_this.$scope.showWorkStreamLoadMore = false;
						}
						_this.$scope.showWHNLoader = false;
						
						//set search results
						if(candybarCount == 0){
							if(_this.$scope.utilService.isEmpty(_this.$scope.globalSearchKeyword)){
								_this.$scope.searchResultsLabel = _this.$scope.config.geti18n()["SBPCORI0038"]; 
							} else {
								_this.$scope.searchResultsLabel = _this.$scope.config.geti18n()["SBPCORI1037"];
							}
						} else {
							_this.$scope.searchResultsLabel = "";
						}

						_this.$scope.showPLMKeylinks=new Array();
						for(var key in _this.$scope.processTasksData){
							if(_this.$scope.processTasksData.hasOwnProperty(key)){
								_this.$scope.showPLMKeylinks[key]=false;
							}
						}
					}, function(response) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", processTasksURL.url).replace("{1}", JSON.stringify(response)));
						_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message": MessageConstants.RESTCALL_ERROR  + processTasksURL.url,"source":_this.$scope.instance});

					},parameters,"","",pathParam);
				};
				
				
				this.$scope.canStartCaseFn = function(uuid,caseTypeId,caseTypeName){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","canStartCase"));
					var permissions = _this.$scope.permissionService.getCaseTypePermissions(caseTypeId);
					if(!permissions){
						_this.$scope.getCaseTypePermissionForStartCase(caseTypeId, caseTypeName,_this.$scope.setCaseTypePermission,uuid);
					}else{
						_this.$scope.setCaseTypePermission(uuid,caseTypeId);
					}
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","canStartCase"));
				};
				
				this.$scope.setCaseTypePermission = function(uuid,caseTypeId){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setCaseTypePermission"));
					if(_this.$scope.permissionService.getCaseTypePermissions(caseTypeId) && _this.$scope.permissionService.getCaseTypePermissions(caseTypeId).platform.objectDisplayConfiguration.canCreate == "true"){
						_this.$scope.canStartCase[uuid] = true;
						_this.$scope.logger.debug("Can start case for uuid="+uuid+"=true");
					}else{
						_this.$scope.canStartCase[uuid] = false;
						_this.$scope.logger.debug("Can start case for uuid="+uuid+"=false");
					}
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setCaseTypePermission"));
				};
				
				this.$scope.startCase = function(caseTypeName, caseTypeId, source){
					var scope = _this.$scope;
					scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","startCase"));
					scope.caseType = new Object();
					scope.caseType.caseTypeName = caseTypeName;
					scope.caseType.caseTypeId = caseTypeId;
					scope.logger.debug("caseTypeName="+caseTypeName+", caseTypeId="+caseTypeId);
					var gadgetParams = {
							"subtype":"case",
							"caseTypeId":caseTypeId
					};
					scope.appspaceUtility
						.newGadgetModal()
						.gadgetId("createInstance_B589C281_10C9_1035_B33C_1")
						.scope(scope)
						.params(gadgetParams)
						.headerTitle(scope.config.geti18n().SBPCORI0726)
						.launchGadget();
					scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","startCase"));			
				};
			
				this.$scope.getCaseTypePermissionForStartCase=function(caseTypeId,caseTypeName,callback,uuid, source){
				
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCaseTypePermission"));
											
				if(typeof _this.$scope.permissionService.getCaseTypePermissions(caseTypeId) =="undefined"){//dont load a permission twice
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CASE_PERMISSION.url));
					_this.restClient
					.invoke(REST_URLS.CASE_PERMISSION,
							function(response, status, headers,
									config, $scope) {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.CASE_PERMISSION.url).replace("{1}", JSON.stringify(response)));
								_this.$scope.permissionService.loadCaseTypePermissions(response);
								
								if(callback){
									callback(uuid,caseTypeId);
								}else{
									if(_this.$scope.selectedCaseTypeId==caseTypeId){
										_this.$scope.selectedCaseTypeId=null;
										_this.$scope.eventBus.fireEvent(EventConstants.COLLAPSE_TLM,caseTypeId,scope);
										return;
									}							
									if(source==null||typeof _this.$scope=="undefined"){
										_this.$scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,caseTypeId,CLMSourceConstants.CLM_CASETYPE);
									}else if(typeof source !="undefined" && source == SourceConstants.CANDY_BAR_CLICK){
										//$scope.eventBus.fireEvent(EventConstants.SHOW_KEYLINKS,"",source);
										_this.$scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,taskTypeId,CLMSourceConstants.KL_CASETYPE);
									}else{
										_this.$scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,taskTypeId,source);
									}
								}
								
								
							},
							function(response, status, headers,
									config, $scope) {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.CASE_PERMISSION.url).replace("{1}", JSON.stringify(response)));
								if(!_this.$scope.$$phase) {
								 	_this.$scope.$digest();
								}
								_this.$scope.gadgetService.partialsLoaderService.launchAlertBox(response);
							}, "",{
								"ids" : caseTypeId
							}, _this.$scope);
				}else if(_this.$scope.selectedCaseTypeId==null){// this can happen when  navigating to inbox and coming back to WHN
					if(source==null||typeof _ths.$scope=="undefined"){
						_this.$scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,caseTypeId,CLMSourceConstants.CLM_CASETYPE);
					}else if(typeof source !="undefined" && source == SourceConstants.CANDY_BAR_CLICK){
						//scope.eventBus.fireEvent(EventConstants.SHOW_KEYLINKS,"",source);
						_this.$scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,caseTypeId,CLMSourceConstants.KL_CASETYPE);
					}else{
						_this.$scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,caseTypeId,source);
					}
				}else{
					
					if(_this.$scope.selectedCaseTypeId==caseTypeId){
							_this.$scope.selectedCaseTypeId=null;
							_this.$scope.eventBus.fireEvent(EventConstants.COLLAPSE_TLM,caseTypeId,scope);
							return;
					}
					 
					if(source==null||typeof _this.$scope=="undefined"){
						_this.$scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,caseTypeId,CLMSourceConstants.CLM_CASETYPE);
					}else{
						_this.$scope.eventBus.fireEvent(EventConstants.CASE_TYPE_PERMISSION_LOADED,caseTypeId,source);
					}
				}
				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getCaseTypePermission"));
	       };
	       
	       this.$scope.fetchCaseSavedSearches = function (caseTypeId){
				var scope=_this.$scope;
				scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","fetchCaseSavedSearches"));
				var caseTypeID = caseTypeId;
				jQuery("#search-text-tlm-"+caseTypeID+"-"+"CLM_CASETYPE").closest(".tlm-container").find(".search-text-tlm").val("");
				scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_CASE_KEYLINKS_METADATA.url));
				_this.restClient.invoke(REST_URLS.GET_CASE_KEYLINKS_METADATA, function(response,status, headers, config,$scope) {
					scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_CASE_KEYLINKS_METADATA.url).replace("{1}", JSON.stringify(response)));
					if(!response.recordCount){
						var currentSavedSearches = [];
						currentSavedSearches.push(response.caseSavedSearches);
					}else{
						var currentSavedSearches = response.caseSavedSearches;
					}
					scope.visibleToMe = []; scope.visibleToEveryOne = []; scope.visibleToSpecificUsers = []; scope.visibleToSpecificTeams = []; scope.visibleToSpecificRoles = [];
					for(var i in currentSavedSearches){
						if(currentSavedSearches.hasOwnProperty(i)){
							switch(currentSavedSearches[i].visibility){
							case CASE_SAVED_SEARCHES_VISIBILITY.ME :
								scope.visibleToMe.push(currentSavedSearches[i]);
								break;
							case CASE_SAVED_SEARCHES_VISIBILITY.EVERYONE :
								scope.visibleToEveryOne.push(currentSavedSearches[i]);
								break;
							case CASE_SAVED_SEARCHES_VISIBILITY.SPECIFIC_USERS :
								scope.visibleToSpecificUsers.push(currentSavedSearches[i]);
								break;
							case CASE_SAVED_SEARCHES_VISIBILITY.SPECIFIC_ROLES :
								scope.visibleToSpecificRoles.push(currentSavedSearches[i]);
								break;
							case CASE_SAVED_SEARCHES_VISIBILITY.SPECIFIC_TEAMS :
								scope.visibleToSpecificTeams.push(currentSavedSearches[i]);
								break;
							}
						}
					}
				}, function(response,status, headers, config,$scope) {
					scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_CASE_KEYLINKS_METADATA.url).replace("{1}", JSON.stringify(response)));
					scope.currentSavedSearches = [];
				},"","",_this.$scope,caseTypeId);
				scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","fetchCaseSavedSearches"));
			};
				
				this.$scope.generateKeyForProcessCBs = function(){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "generateKeyForProcessCBs"));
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
				
				this.$scope.capturePLMState = function(pKey, index, uuid){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "capturePLMState"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pKey").replace("{1}",pKey));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "index").replace("{1}",index));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",uuid));
		 	 	 	if(!_this.$scope.processService.plmStates[pKey])
		 	 	 		_this.$scope.processService.plmStates[pKey] = {};
		 	 	 	_this.$scope.processService.plmStates[pKey].index = index;
		 	 	 	_this.$scope.processService.plmStates[pKey].uuid = uuid;
		 	 	 	_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","capturePLMState"));
		 	 	};
		 	 	 	
		 	 	 this.$scope.showTooltip = function(message){
		 	 		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER_WITH_PARAM.replace("{0}", "showTooltip").replace("{1}",message));
		 				return _this.$scope.tooltipMessage = TooltipConstants[message];
		 			};
		 			
		 			this.$scope.smartTrunc =function(text,maxLength) {
		 				_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER_WITH_PARAM.replace("{0}", "smartTrunc").replace("{1}", text+" : "+maxLength));
					    if (text.length > maxLength && text.length >5) {
					        var startText = text.substring(0,  Math.ceil((maxLength-3)/2));
					        var endText = text.substring(text.length - Math.floor((maxLength-3)/2), text.length);
					        return startText + '...' + endText;
					       }else if(maxLength <=3){
					    	return "...";
					    }
					    return text;
				  };
				
				this.$scope.splitString = function(string, token,getIndex) {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER_WITH_PARAM.replace("{0}", "splitString").replace("{1}", "string : "+string+" , token : "+token+" getIndex : "+getIndex));
					if(string != undefined){
						var  splittedValues = string.split(token);
						_this.$scope.processProjectName = splittedValues[getIndex];
						return _this.$scope.processProjectName;
					}
						return undefined;
				};
				
				this.$scope.computedCount = function(count){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER_WITH_PARAM.replace("{0}", "computedCount").replace("{1}", "count : "+count));
					if(count <1000){
						_this.$scope.trimmedCount = count;
					}else if(count <=1000000){
						_this.$scope.trimmedCount = (count/1000|0) +"K";
					}else if(count > 1000000){
						_this.$scope.trimmedCount = (count/1000000|0) +"M";
					}else{
						_this.$scope.trimmedCount = 0;
					}
					
					return _this.$scope.trimmedCount;
				};
			
				this.$scope.togglePLMCB = function(pKey,index,type,pageNo,pageSize,uuid){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","togglePLMCB"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pKey").replace("{1}",pKey));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "index").replace("{1}",index));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "type").replace("{1}",type));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNo").replace("{1}",pageNo));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}",pageSize));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",uuid));
					
					_this.$scope. selectedPLMBadges[index] = PLM_INSTANCE_STATUS_CONSTATNTS.DEFAULT;
						_this.$scope.processService.initPlmPaginationCache(pKey,uuid,pageNo,pageSize);
						_this.$scope.getProcessModelKeyLinks(pKey);
						//_this.$scope.getProcessInstances(pKey,index,type,pageNo,pageSize,uuid);
				};
				
				this.$scope.getProcessModelKeyLinks = function(index) {
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getProcessModelKeyLinks"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "index").replace("{1}",index));
					
					var process = _this.$scope.processTasksData[_this.$scope.processNameToKeyMap[index]];
					
					var successFunc =  function(responseText) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.PROCESS_MODEL_KEYLINKINFO_GET.url).replace("{1}", JSON.stringify(responseText)));
			            var processVersions =  responseText.processVersions;
		                var totalProcessVersion={};
		                totalProcessVersion.totalInstances=0;
		                totalProcessVersion.runningInstances=0;
		                totalProcessVersion.erroredInstances=0;
		                totalProcessVersion.completedInstances=0;
		                totalProcessVersion.otherInstances=0;
		         
		                
		                for(var i=0;processVersions && i<processVersions.length;i++){
		                	var processVersion = processVersions[i];
		                	
		                	totalProcessVersion.totalInstances= parseInt(totalProcessVersion.totalInstances) + parseInt(processVersion.totalInstances);
		                	totalProcessVersion.runningInstances= parseInt(totalProcessVersion.runningInstances) + parseInt(processVersion.runningInstances);
		                	totalProcessVersion.erroredInstances= parseInt(totalProcessVersion.erroredInstances) + parseInt(processVersion.erroredInstances);
		                	totalProcessVersion.completedInstances= parseInt(totalProcessVersion.completedInstances) + parseInt(processVersion.completedInstances);
		                	totalProcessVersion.otherInstances= parseInt(totalProcessVersion.otherInstances) + parseInt(processVersion.otherInstances);
		               }
	
		                
		                process.totalProcessVersion = totalProcessVersion;
		                //_this.eventBus.fireEvent(EventConstants.GET_PLM_KEYLINKS, "");
					};
					
					 var errorCallback = function(responseText){
						 _this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.PROCESS_MODEL_KEYLINKINFO_GET.url).replace("{1}", JSON.stringify(responseText)));
				      };
			        
	
				       var parameters = [];
	
				    if(process){
				    	_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.PROCESS_MODEL_KEYLINKINFO_GET.url));
			        _this.restClient.invoke(
							REST_URLS.PROCESS_MODEL_KEYLINKINFO_GET, 
						successFunc,errorCallback,
							[{"name":"processKey","value":process.processKey}],"",_this.$scope);
				    }
				};
				
				
				
				this.$scope.getKeyLinksIcon = function(icon,keyLinkName){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getKeyLinksIcon"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "icon").replace("{1}",icon));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "keyLinkName").replace("{1}",keyLinkName));
					
					if(icon == "ck-icon-tab-fill-std"){
						var selectedIcon = KeyLinksIconConstants[keyLinkName];
						return _this.$scope.klIcon = selectedIcon==undefined ?KeyLinksIconConstants.Default :selectedIcon;
					}
					else {
						return _this.$scope.klIcon = icon;
					}
				};
				
				this.$scope.showTLMKeyLinks=function(taskType){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","showTLMKeyLinks"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskType").replace("{1}",taskType));
										
					_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_KEYLINKS_COUNT.url));
					_this.restClient.invoke(REST_URLS.GET_KEYLINKS_COUNT, function(response,status, headers, config,$scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_KEYLINKS_COUNT.url).replace("{1}", JSON.stringify(response)));
						if (!response.keyLinks.length) {
							taskType.keyLinks = [];
							taskType.keyLinks[0] = response.keyLinks;
						}else{
							taskType.keyLinks = response.keyLinks;
						}
						$scope.tasksData.each(function(data){
							if(data.taskTypeID == taskType.taskTypeID){
								data.keyLinks = taskType.keyLinks;
								return false;
							}
						});
						
						if($scope.processTasksData !=undefined){
							for (var key in $scope.processTasksData) {
								  if ($scope.processTasksData.hasOwnProperty(key)) {
								    var processData = $scope.processTasksData[key];
								    if(processData.tasks != undefined && processData.tasks.length){
										processData.tasks.each(function(data){
											if(data.taskTypeID  == taskType.taskTypeID){
												data.keyLinks = taskType.keyLinks;
											}
										});
									}
								    
								  }
								}
						}
						_this.eventBus.fireEvent(EventConstants.GET_KEYLINKS, "");
					}, function(response,status, headers, config,$scope) {
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_KEYLINKS_COUNT.url).replace("{1}", JSON.stringify(response)));
						_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK_STATUS.replace("{0}", status));
						taskType.keyLinks = [];
					},"","",_this.$scope,taskType.taskTypeID);
				 };
				 
				 /**
				  * Display CLM keylinks
				  * @param caseType
				  */
				 this.$scope.showCLMKeyLinks=function(caseType){
					 var scope=_this.$scope;
					scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","showCLMKeyLinks"));
					scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_CASE_KEYLINKS_METADATA.url));
					this.restClient.invoke(REST_URLS.GET_CASE_KEYLINKS_METADATA, function(response,status, headers, config,$scope) {
						$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_CASE_KEYLINKS_METADATA.url).replace("{1}", JSON.stringify(response)));
						if (!response.recordCount) {
							caseType.keyLinks = [];
							caseType.keyLinks[0] = response.caseSavedSearches;
						}else{
							caseType.keyLinks = response.caseSavedSearches;
						}
						
						var keylinksToDisplay = [];
						
						var storedCaseKL = scope.sharedService.userPreferences['customisedCaseKeylinks'];
						if(!storedCaseKL)
							var selectedKeylinks = new Object();
						else
							var selectedKeylinks = JSON.parse(storedCaseKL);
						
						if(selectedKeylinks[caseType.caseTypeID] && selectedKeylinks[caseType.caseTypeID].size != 0){
							var selectedKeyLinksForType = selectedKeylinks[caseType.caseTypeID];
							var keyLinksMap = new Object();
							for(var i in selectedKeyLinksForType){
								if(selectedKeyLinksForType.hasOwnProperty(i)){
									keyLinksMap[selectedKeyLinksForType[i].name] = selectedKeyLinksForType[i];
								}
							}
							for(i=0;i<caseType.keyLinks.length;i++){
								if(keyLinksMap[caseType.keyLinks[i].savedSearchMetaData.displayValue] != undefined){
									caseType.keyLinks[i].keyLinkIcon = keyLinksMap[caseType.keyLinks[i].savedSearchMetaData.displayValue].keyLinkIcon;
									keylinksToDisplay.push(caseType.keyLinks[i]);
								}
							}
						}
						else{
							var alertMessage=MessageConstants.CASE_KEYLINKS_CONFIGURE_CONFIRMATION.replace("{0}",caseType.caseTypeName);
							scope.gadgetService.partialsLoaderService.launchConfirmDialog(alertMessage,function(){
								scope.fetchCaseKeyLinks(caseType);
							});				
						    return;
						}				
						
						caseType.keyLinks = keylinksToDisplay;
						
						scope.caseData.each(function(data){
							if(data.caseTypeID == caseType.caseTypeID){
								data.keyLinks = caseType.keyLinks;
								return false;
							}
						});
						
						scope.eventBus.fireEvent(EventConstants.GET_CASE_KEYLINKS, "");
						scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.GET_CASE_KEYLINKS));
					}, function(response,status, headers, config,$scope) {
						$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_CASE_KEYLINKS_METADATA.url).replace("{1}", JSON.stringify(response)));
						caseType.keyLinks = [];
					},"","",scope,caseType.caseTypeID);
					scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","showCLMKeyLinks"));	 
				 };
				
				   this.$scope.getBadgesName = function(type){
					   _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getBadgesName"));
					   _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "type").replace("{1}",type));
				    	  if(type ==-1){
				    		  return PROCESS_CB_CONSTANTS.ALL_INSTANCE_BADGE;
				    	  }else if(type == TYPE_FAILED){
				    		  return PROCESS_CB_CONSTANTS.ERRORED_INSTANCE_BADGE;
				    	  }else if(type == TYPE_STARTED){
				    		  return PROCESS_CB_CONSTANTS.RUNNING_INSTANCE_BADGE;
				    	  }else if (type == TYPE_COMPLETED){
				    		  return PROCESS_CB_CONSTANTS.COMPLETED_INSTANCE_BADGE;
				    	  }else if(type == TYPE_OTHERS){
				    		  return PROCESS_CB_CONSTANTS.OTHERS_INSTANCE_BADGE;
				    	  }else {
				    		  return PROCESS_CB_CONSTANTS.DEFAULT_SELECTED_BADGE;
				    	  }
				      };
				      
			      this.$scope.loadProcessFilterDialog = function(){
			    	  _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadProcessFilterDialog"));
						var processSearchPanel=jQuery('.panel-body-search');
						if(!processSearchPanel.is(":visible")){
							processSearchPanel.slideToggle("fast");
						}
					};
						
					this.$scope.closeProcessFilterDialog = function(){
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","closeProcessFilterDialog"));
						var processSearchPanel=jQuery('.panel-body-search');
						if(processSearchPanel.is(":visible")){
							processSearchPanel.slideToggle("fast");
						}
					};
						
					this.$scope.filterWHNByType = function(){
						_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","filterWHNByType"));
						_this.$scope.closeProcessFilterDialog();
						if(this.globalSearchKeyword && this.globalSearchKeyword!=''){
							_this.$scope.globalSearchKeyword = this.globalSearchKeyword;
						}else{
							_this.$scope.globalSearchKeyword = '';
						}
						
						var selectedTypes = [];
						var selectedTypeText = [];
						
						_this.$scope.refreshWhnData(true);
						if(this.globalSearchProcessCheck){
							selectedTypes.push(CANDYBARTYPE_CONSTANTS.PROCESSTYPE);
							selectedTypeText.push(TooltipConstants.PROCESS_TYPE);
						}
						if(this.globalSearchTaskCheck){
							selectedTypes.push(CANDYBARTYPE_CONSTANTS.TASKTYPE);
							selectedTypeText.push(TooltipConstants.TASK_TYPE);
						}
						if(this.globalSearchCaseCheck){
							selectedTypes.push(CANDYBARTYPE_CONSTANTS.CASETYPE);
							selectedTypeText.push(TooltipConstants.CASE_TYPE);
						}
						
						 _this.$scope.userPreferences.showOnlyPinnedTypes = this.showOnlyPinnedTypes;
						
			            _this.$scope.sharedService.updateUserPreference(PREFERENCE_CONSTANTS.WORK_STREAM_FILTER,selectedTypes.toString(),PREFERENCE_CONSTANTS.SBP_COMMON_PREFERENCES,true);
			            _this.$scope.LHSDatatoShow = selectedTypes.toString();
						if(selectedTypes.length==0){
							selectedTypes.push(CANDYBARTYPE_CONSTANTS.ALL_TYPES);
						}
						
						if(selectedTypeText.length ==0){
							_this.$scope.panelSubHeaderText = "";
						}else{
							_this.$scope.panelSubHeaderText = "Sorted By " + selectedTypeText.toString();
						}
						
						_this.$scope.LHSDatatoShow = selectedTypes.toString();
						_this.$scope.logger.info("Returing from filterWHNByType() ");
					};
						
						this.$scope.refreshWhnData = function(filter){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","refreshWhnData"));
							_this.$scope.logger.info("Invoked refreshWhnData() ");
							_this.$scope.showWHNLoader = true;
							_this.$scope.panelSubHeaderText = "";
							_this.$scope.whnPageNumber =1;
							_this.$scope.tasksData=[];
							_this.$scope.processTasksData=[];
							_this.$scope.caseData=[];
							_this.$scope.globalSearchKeyword = this.globalSearchKeyword;
							_this.$scope.showWorkStreamLoadMore = false;
							//jQuery("#whnLoadMore").addClass("ng-hide");	
							_this.$scope.getWhnPageSize(true);
						};
						
						
					  this.$scope.togglePin = function(pinType,pinned,pinId){
						  	_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","togglePin"));
						  	_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pinType").replace("{1}",pinType));
						  	_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pinned").replace("{1}",pinned));
						  	_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pinId").replace("{1}",pinId));
							
						  	_this.$scope.updatePin(pinType,pinned,pinId,null,null);
					  };
					  
					  /**
					   * Update pin type
					   * @param pinTYpe
					   * @param pinned
					   * @param pinid
					   * @param callback
					   * @param callbackParams - array
					   */
					  this.$scope.updatePin = function(pinType,pinned,pinId,callback,callbackParams){
						  
						  	_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updatePin"));
						  
							pinned = !(pinned === "true");
							_this.$scope.isPinned = pinned;			
							_this.$scope.toggleTaskTypeIdPin = pinId;
							_this.$scope.pinType = pinType;
							var urlString = REST_URLS.GET_USER_PREFERENCES.url + "/"+pinType;
							var urlObj={url:urlString,method:'GET',isArray:false, serverType:SERVER_TYPES.TE};
							
							_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", urlString));
							_this.restClient.invoke(urlObj, function(response,status, headers, config,scope) {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", urlString).replace("{1}", JSON.stringify(response)));
								var pinnedTaskTypes ="";
								if(scope.pinType == "pinnedTaskTypeList"){
									 pinnedTaskTypes =response.pinnedTaskTypeList;
								}if(scope.pinType == "pinnedProcessList"){
									 pinnedTaskTypes =response.pinnedProcessList;
								}if(scope.pinType == "pinnedProcessTaskTypeList"){
									 pinnedTaskTypes =response.pinnedProcessTaskTypeList;
								}if(scope.pinType == "pinnedCaseTypeList"){
									 pinnedTaskTypes =response.pinnedCaseTypeList;
								}
									
								if(scope.isPinned){
								// Update the list by adding this taskType
									if(pinnedTaskTypes[0]=="null"){
										pinnedTaskTypes.splice(0,1,scope.toggleTaskTypeIdPin);
									}
									else{
										pinnedTaskTypes.push(scope.toggleTaskTypeIdPin);
									}				
								}
								else{
									// Update the list by removing this taskType
									var index = pinnedTaskTypes.indexOf(scope.toggleTaskTypeIdPin);
									if (index > -1) {
										pinnedTaskTypes.splice(index, 1);
									}	
								}	
								if(scope.utilService.isDefined(callback) && scope.utilService.isDefined(callbackParams)){
									callback.apply(null,callbackParams);
								} else {
									//refresh the WHN page
									scope.refreshWhnData(false);
								}
								_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.PIN_LIST_UPDATE));
								_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pinnedTaskTypes").replace("{1}",pinnedTaskTypes));
								_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "scope.pinType").replace("{1}",scope.pinType));
								_this.eventBus.fireEvent(EventConstants.PIN_LIST_UPDATE,pinnedTaskTypes,scope.pinType);
								
							}, function(response,status, headers, config,scope) {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", urlString).replace("{1}", JSON.stringify(response)));
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK_STATUS.replace("{0}", status));
								_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + urlObj.url,"source":_this.$scope.instance});
							},"","",_this.$scope);
					  };
					  this.$scope.updatePinList = function(pinnedList,pinType){
						  _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updatePinList"));
						  _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pinnedList").replace("{1}",pinnedList));
						  _this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pinType").replace("{1}",pinType));
						  
							var preferenceJSON ={};
							preferenceJSON["preferenceName"]=pinType;
							preferenceJSON["preferenceValue"]=pinnedList;
							var jsonDataString=JSON.stringify(preferenceJSON);
							_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_PREFERENCES_UPDATE.url));
							_this.restClient.invoke(REST_URLS.USER_PREFERENCES_UPDATE,function(response,status, headers, config,scope) {	
										_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.USER_PREFERENCES_UPDATE.url).replace("{1}", JSON.stringify(response)));
										//console.debug(response);				
									},function(response,status, headers, config,scope) {
										_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.USER_PREFERENCES_UPDATE.url).replace("{1}", JSON.stringify(response)));
										_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK_STATUS.replace("{0}", status));
										_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.USER_PREFERENCES_UPDATE.url,"source":_this.$scope.instance});
									},"",jsonDataString,_this.$scope,"");
						};
						
						this.$scope.initializeGlobalPermissions = function() {
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initializeGlobalPermissions"));
							//Need to make the REST Call to initialize Global Permissions
							_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_ACCESS_PRIVILEGES.url));
							_this.restClient.invoke(REST_URLS.USER_ACCESS_PRIVILEGES, function(response) {
								//RESPONSE Callback
								//Parse Permissions Object	
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.USER_ACCESS_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
								_this.$scope.permissionService.loadGlobalPermissions(response);
								_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.GLOBAL_PERMISSION_LOADED));
								_this.eventBus.fireEvent(EventConstants.GLOBAL_PERMISSION_LOADED);
								
							}, function(response) {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.USER_ACCESS_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
								_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.USER_ACCESS_PRIVILEGES.url,"source":_this.$scope.instance});
							});
						};
						
						this.$scope.initWorkStreamTypesSelection = function(){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initWorkStreamTypesSelection"));
							var workStreamFilterPreference = _this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.WORK_STREAM_FILTER);
							if(workStreamFilterPreference && workStreamFilterPreference != ""){
								if(workStreamFilterPreference.indexOf(CANDYBARTYPE_CONSTANTS.PROCESSTYPE) > -1){
									_this.$scope.globalSearchProcessCheck = true;
								}
								if(workStreamFilterPreference.indexOf(CANDYBARTYPE_CONSTANTS.TASKTYPE) > -1){
									_this.$scope.globalSearchTaskCheck = true;
								}
								if(workStreamFilterPreference.indexOf(CANDYBARTYPE_CONSTANTS.CASETYPE) > -1){
									_this.$scope.globalSearchCaseCheck = true;
								}
								_this.$scope.LHSDatatoShow = workStreamFilterPreference;
							}
							
							_this.$scope.showOnlyPinnedTypes = _this.$scope.utilService.isTrue(_this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.SHOW_ONLY_PINNED_TYPES));
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initWorkStreamTypesSelection"));
							
						}
						
						this.$scope.getLMConfig = function(){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getLMConfig"));
							var config = {};
							
							var params = {};
							params['type'] = 'tlm';
							params['typeId'] = 'abc';
							
							config['params'] = params;
							
							return config;
						};
						
						this.$scope.refreshTLMForKeyLinks = function(taskType,savedSearchID,source,pageNumber,pageSize,uuid){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","refreshTLMForKeyLinks"));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskType").replace("{1}",taskType));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchID").replace("{1}",savedSearchID));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",source));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNumber").replace("{1}",pageNumber));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}",pageSize));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",uuid));
							
							_this.$scope.sharedService.getBusinessDataColumns(taskType.taskTypeID,[{"name":EventConstants.REFRESH_TLM_FOR_KEYLINKS,"payload":{
								"taskType":taskType,"savedSearchID":savedSearchID,"source":source,"pageNumber":pageNumber,"pageSize":pageSize,"uuid":uuid
							 }}]);
						};
						
						this.$scope.refreshTLMForKeyLinksSuccessCallback = function(taskType,savedSearchID,source,pageNumber,pageSize,uuid){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","refreshTLMForKeyLinksSuccessCallback"));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskType").replace("{1}",taskType));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchID").replace("{1}",savedSearchID));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",source));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageNumber").replace("{1}",pageNumber));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pageSize").replace("{1}",pageSize));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",uuid));
							
							_this.$scope.tlmService.tlmPaginationCache[source].keyLinkSavedSearchId = savedSearchID;
							
							var searchQuery ={};
							searchQuery["pageSize"]=pageSize;
							searchQuery["pageNum"]=pageNumber;
							searchQuery["pageCountReq"]="true";
	
							var includeBusinessData = false;
							var _uuid = uuid;
							var businessDataFields = _this.$scope.sharedService.getTLMBusinessDataFieldsPerTaskType(taskType.taskTypeID);
							if(businessDataFields && businessDataFields.length>0){
								includeBusinessData=true;
							}
							searchQuery["includeBusinessData"]=includeBusinessData;
							
							var searchQueryJson = JSON.stringify(searchQuery);
							
							_this.$scope.taskTypeId = taskType.taskTypeID;
							
							_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_INBOX_TASK_LIST_POST.url));
							_this.restClient.invoke(REST_URLS.TASK_INBOX_TASK_LIST_POST, function(response,status, headers, config,$scope) {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_INBOX_TASK_LIST_POST.url).replace("{1}", JSON.stringify(response)));
								if(!response.tasks)
									response.tasks = [];
								
								response['taskTypeId'] = $scope.taskTypeId;
								response['dataType'] = "keyLink";
								_this.$scope.logger.debug("Firing event : "+EventConstants.REFRESH_LIST_TLM);
								_this.eventBus.fireEvent(EventConstants.REFRESH_LIST_TLM +'_' + _uuid,response);
								
							}, function() {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_INBOX_TASK_LIST_POST.url).replace("{1}", JSON.stringify(" ")));
							},null,searchQueryJson,_this.$scope,taskType.taskTypeID+ "/" + savedSearchID);
							
						};
						
						/**
						 * Refresh CLM keylinks
						 */
						this.$scope.refreshCLMForKeylink = function(caseType,savedSearchID,uuid){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","refreshCLMForKeylink"));
							_this.$scope.keyLinkSavedSearchId = savedSearchID;
							_this.$scope.logger.debug("keyLinkSavedSearchId="+savedSearchID);
							var payload = {
									'caseSavedSearchId':savedSearchID
							};
							_this.eventBus.fireEvent(EventConstants.REFRESH_CLM_KEYLINKS+"_"+uuid,payload,CLMSourceConstants.KL_CASETYPE);
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","refreshCLMForKeylink"));			
						};
						
						this.$scope.initiatePLMReload = function(type, pKey, index, badgeType,uuid){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initiatePLMReload"));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "type").replace("{1}",type));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pKey").replace("{1}",pKey));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "index").replace("{1}",index));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "badgeType").replace("{1}",badgeType));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",uuid));
							
							var payload = {};
							payload['type'] = type;
							payload['pKey'] = pKey;
							payload['index'] = index;
							payload['badgeType'] = badgeType;
							
							if(badgeType == '1'){
								_this.$scope.selectedPLMBadges[index] = PLM_INSTANCE_STATUS_CONSTATNTS.RUNNING;
							}else if(badgeType == '4'){
								_this.$scope.selectedPLMBadges[index] = PLM_INSTANCE_STATUS_CONSTATNTS.FAILED;
							}else if(badgeType == '16'){
								_this.$scope.selectedPLMBadges[index] = PLM_INSTANCE_STATUS_CONSTATNTS.OTHERS;
							}else if(badgeType == '2'){
								_this.$scope.selectedPLMBadges[index] = PLM_INSTANCE_STATUS_CONSTATNTS.COMPLETED;
							}else if(badgeType == '-1'){
								_this.$scope.selectedPLMBadges[index] = PLM_INSTANCE_STATUS_CONSTATNTS.ALL;
							}
							_this.$scope.logger.debug("Firing event : "+EventConstants.REFRESH_LIST_PLM );
							_this.eventBus.fireEvent(EventConstants.REFRESH_LIST_PLM + "_" + uuid , payload);
							//fix for SBP-2716
							_this.eventBus.fireEvent(EventConstants.CLEAR_LM_SEARCH_BOX + "_" + uuid);
						};
						
						this.$scope.updateTwitterStream= function(taskTypeName){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateTwitterStream"));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeName").replace("{1}",taskTypeName));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.LOAD_TWITTERSTREAM));
							_this.eventBus.fireEvent(EventConstants.LOAD_TWITTERSTREAM,taskTypeName);
						};
						
						this.$scope.updateExpertLocationFinder = function(tasktypeName){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateExpertLocationFinder"));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tasktypeName").replace("{1}",tasktypeName));
							var parameters= [];
							parameters.push({name:"taskTypeName",value:tasktypeName});
							
							_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_TYPE_GUIDANCE_DATA_BYPAGE.url));
							_this.restClient.invoke(REST_URLS.TASK_TYPE_GUIDANCE_DATA_BYPAGE, function(response) {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_TYPE_GUIDANCE_DATA_BYPAGE.url).replace("{1}", JSON.stringify(response)));
								if(response.expertList != undefined ){
									var locationList = [];
									for(var i=0;i<response.expertList.length;i++){
										locationList.push({"location":response.expertList[i].location});
									}
									_this.eventBus.fireEvent("LOCATION_EVENT", locationList);
								}
							}, function(response) {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_TYPE_GUIDANCE_DATA_BYPAGE.url).replace("{1}", JSON.stringify(response)));
								_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.TASK_TYPE_GUIDANCE_DATA_BYPAGE.url,"source":_this.$scope.instance});
								_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", "CLEAR_MAPS_EVENT"));
								_this.eventBus.fireEvent("CLEAR_MAPS_EVENT");
							},parameters,"",_this.$scope);
						};
						
						this.$scope.updateActivityStream= function(candyBarId, candyBarName){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateActivityStream"));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "candyBarId").replace("{1}",candyBarId));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "candyBarName").replace("{1}",candyBarName));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.LOAD_ACTIVITYSTREAM));
							_this.eventBus.fireEvent(EventConstants.LOAD_ACTIVITYSTREAM,candyBarId,candyBarName);			
						};
						
						this.$scope.updateExpertsPanel= function(taskTypeName){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateExpertsPanel"));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeName").replace("{1}",taskTypeName));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.LOAD_EXPERTSPANEL));
							_this.eventBus.fireEvent(EventConstants.LOAD_EXPERTSPANEL,taskTypeName);
						};
						
						
						this.$scope.fetchKeyLinks = function (taskType){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","fetchKeyLinks"));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskType").replace("{1}",taskType));
							var taskTypeID = taskType.taskTypeID;
							var taskTypeName = taskType.taskTypeName;
							
							_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_KEYLINKS.url));
							_this.restClient.invoke(REST_URLS.GET_KEYLINKS, function(response,status, headers, config,$scope) {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_KEYLINKS.url).replace("{1}", JSON.stringify(response)));
								if(!response.savedSearches.length){
									_this.$scope.currentKeyLinks = [];
									
									_this.$scope.currentKeyLinks[0] = response.savedSearches;
									_this.$scope.logger.debug("*****************************saved searches length not null*******************************");
								}else{
									_this.$scope.currentKeyLinks = response.savedSearches;
								}
								_this.$scope.currentMasterKeyLinks=[];
								angular.copy(_this.$scope.currentKeyLinks,_this.$scope.currentMasterKeyLinks);
								_this.$scope.selectedKeyLinkNames = [];
								var i=0;
								var currentSelectedKeyLinksTemp = [];
								for(i=0;i<_this.$scope.currentKeyLinks.length;i++){
									if(_this.$scope.currentKeyLinks[i].isSelected == "true"){
										_this.$scope.currentKeyLinks[i].isSelected = true;
										_this.$scope.currentKeyLinks[i].selectedValue = _this.$scope.currentKeyLinks[i].name
										_this.$scope.selectedKeyLinkNames[_this.$scope.selectedKeyLinkNames.length] = _this.$scope.currentKeyLinks[i].name + "-1";
										currentSelectedKeyLinksTemp[currentSelectedKeyLinksTemp.length] = _this.$scope.currentKeyLinks[i];
										if(currentSelectedKeyLinksTemp.length == 5){
											break;
										}
									}
								}
								var cnt=1;
								while(currentSelectedKeyLinksTemp.length!=5){
									currentSelectedKeyLinksTemp[currentSelectedKeyLinksTemp.length] = {name:"",isSelected :true,keyLinkIcon:"ck-icon-tab-fill-std",counter:cnt++,dbID:"",selectedValue:""};
								}
								_this.$scope.currentSelectedKeyLinks = currentSelectedKeyLinksTemp;
								
								_this.$scope.currentTaskTypeID = taskTypeID;
								_this.$scope.currentTaskTypeName = _this.$scope.config.geti18n().SBPCORI0556 +' - ' + taskTypeName;
								_this.$scope.dupKeyErrorMsg = false;
								_this.$scope.disableSave = true;
								_this.$scope.taskToBeSaved = taskType;
								jQuery("#key-links-customization-gadget").modal('show');
								jQuery("#key-links-customization-gadget").load(jQuery(this),function(){
									jQuery(".btn-group").unbind("change").bind("change",function(e){
										console.log(e);
									})
								});
								
							}, function(response,status, headers, config,$scope) {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_KEYLINKS.url).replace("{1}", JSON.stringify(response)));
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK_STATUS.replace("{0}", status));
							},"","",_this.$scope,taskTypeID + "/" + taskTypeName);
						};
						
						this.$scope.saveKeyLinks = function(){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","saveKeyLinks"));

							var i = 0 ;
							var selectedKeyLinks = "{";
							var delim = '';
							
							for(i=0;i<_this.$scope.currentSelectedKeyLinks.length;i++){
								if(_this.$scope.currentSelectedKeyLinks[i].isSelected){
									if(_this.$scope.currentSelectedKeyLinks[i].selectedValue){
										var tempId='';
										var tempIcon = '';
										for(var j=0;j<_this.$scope.currentMasterKeyLinks.length;j++){
											if(_this.$scope.currentSelectedKeyLinks[i].selectedValue==_this.$scope.currentMasterKeyLinks[j].name || 
												(_this.$scope.currentSelectedKeyLinks[i].dbID==_this.$scope.currentMasterKeyLinks[j].dbID  && _this.$scope.currentSelectedKeyLinks[i].name == _this.$scope.currentSelectedKeyLinks[i].selectedValue)){

												tempId	=_this.$scope.currentMasterKeyLinks[j].dbID;
												tempIcon=_this.$scope.currentSelectedKeyLinks[i].keyLinkIcon;
												break;
											}
										
										}
										selectedKeyLinks += delim + "\"" + tempId + "\"" + " : \"" + tempIcon + "\"";
										delim = ",";
									}
								}
							}
							selectedKeyLinks += "}";
							
							_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.UPDATE_KEYLINKS.url));
							_this.restClient.invoke(REST_URLS.UPDATE_KEYLINKS, function(response,status, headers, config,$scope) {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.UPDATE_KEYLINKS.url).replace("{1}", JSON.stringify(response)));
								_this.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.UPDATE_KEYLINKS_SUCCESS_NOTIFICATION);
								_this.$scope.showTLMKeyLinks(_this.$scope.taskToBeSaved);
							}, function(response,status, headers, config,$scope) {
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.UPDATE_KEYLINKS.url).replace("{1}", JSON.stringify(response)));
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK_STATUS.replace("{0}", status));
								_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.UPDATE_KEYLINKS_FAILURE_NOTIFICATION,"source":_this.$scope.instance});
							},"",selectedKeyLinks,_this.$scope,_this.$scope.currentTaskTypeID);
							
						};
						
						this.$scope.validateDuplicateKeyLink = function(keyLink,inx){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","validateDuplicateKeyLink"));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "keyLink").replace("{1}",keyLink));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "inx").replace("{1}",inx));
							
							var dup = jQuery.inArray(keyLink.selectedValue + "-" + (keyLink.isSelected?1:0), _this.$scope.selectedKeyLinkNames);
							if(dup==-1){
								//_this.$scope.logger.debug("Selected keylink is not duplicate");
								_this.$scope.selectedKeyLinkNames[inx] = keyLink.selectedValue + "-" + (keyLink.isSelected?1:0);
								_this.$scope.dupKeyErrorMsg = false;
								_this.$scope.disableSave = false;
								if(findDuplicate(_this.$scope.selectedKeyLinkNames)){
									_this.$scope.dupKeyErrorMsg = true;
									_this.$scope.disableSave = true;
								}
							}else{
								if(_this.$scope.selectedKeyLinkNames[dup] !=-1){
									//_this.$scope.logger.debug("Selected keylink is a duplicate keylink");
									_this.$scope.selectedKeyLinkNames[inx] = keyLink.selectedValue + "-" + (keyLink.isSelected?1:0);
									_this.$scope.dupKeyErrorMsg = keyLink.isSelected;
									_this.$scope.disableSave = true;
								}else{
									//_this.$scope.logger.debug("Selected keylink is not duplicate");
									_this.$scope.dupKeyErrorMsg = false;
									_this.$scope.disableSave = false;
									if(findDuplicate(_this.$scope.selectedKeyLinkNames)){
										_this.$scope.dupKeyErrorMsg = true;
										_this.$scope.disableSave = true;
									}
								}
							}
						};
						
						this.$scope.$on("icon-changed", function() {
									_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", "icon-changed"));
									  _this.$scope.disableSave = false;
								  }
						);
							
							var findDuplicate=function checkIfArrayHasDuplicate(myArray){
								_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","findDuplicate"));
								_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "myArray").replace("{1}",myArray));
								var  isDup=false;
								for (var i = 0; i < myArray.length; i++){
									if(!(myArray[i]=='' || myArray[i]=='-1')){
										for (var j = i+1; j < myArray.length; j++){
											if (i != j){
												if (myArray[i] == myArray[j]){
													isDup=true;
													break;
												}
											}
										}
									}
								}
								//scope.logger.debug("Array has duplicate :"+isDup);
								return isDup;
							};
							
							this.$scope.startTask = function(taskType,source,uuid){
								_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","startTask"));
								_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskType").replace("{1}",taskType));
								_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",source));
								_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",uuid));
								
								_this.$scope.permission = _this.$scope.permissionService.getTaskTypePermissions(taskType.taskTypeID);
								var currentWindowWidth=jQuery(window).width();
								_this.$scope.startTaskModalStyle = (currentWindowWidth*75/100) +"px";
								if(_this.$scope.permission == undefined){
									_this.$scope.getTaskTypePermissionsForStartTask(taskType.taskTypeID,SourceConstants.START_TASK);
									_this.eventBus.addEventListener(EventConstants.TASK_TYPE_PERMISSION_LOADED_FOR_START_TASK,function(eventType,taskTypeId,source){ 		
										_this.$scope.permission = _this.$scope.permissionService.getTaskTypePermissions(taskType.taskTypeID);
										_this.$scope.startNewTask(taskType,source);
										_this.eventBus.removeEventListener(EventConstants.TASK_TYPE_PERMISSION_LOADED_FOR_START_TASK,function(eventType,taskTypeId,source){						
										});
									});
									
								} else {
									_this.$scope.startNewTask(taskType,source,uuid);
								}		
							};
							
							this.$scope.startNewTask = function(taskType,source,uuid){
								_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","startNewTask"));
								_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskType").replace("{1}",taskType));
								_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",source));
								_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",uuid));
								
								if(_this.$scope.permission.queuetask){
									_this.$scope.currentStartURL = '/business.console.startTask?taskType=' + taskType.taskTypeID;
									jQuery("#startTask-gadget").modal('show');
									jQuery("#startTask-gadget").on('shown.bs.modal', function (e) {
										
										jQuery(".caf-date-container").each(function() {
											  var clientID =  jQuery(this).parent().attr('id');
											  var dateModel = CAF.model(clientID);
											  dateModel.refresh();
											});
										
										if(taskType.taskTypeID){
											jQuery(".start-task-close-gadget, #startTask-gadget .close-icon").unbind('click').click(function(){
												var payload = {};
												payload.taskTypeId = taskType.taskTypeID;
												payload.source = source;
												_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.REFRESH_LIST_TLM+'_'+uuid).replace("{1}",JSON.stringify(payload)));
												_this.eventBus.fireEvent(EventConstants.REFRESH_LIST_TLM+'_'+uuid,payload);
											});
										}else{
												jQuery(".start-task-close-gadget, #startTask-gadget .close-icon").unbind('click');
											}
								    });
								}else{
									var alertMessage="You do not have permission to start a task.";			
									_this.$scope.gadgetService.partialsLoaderService.launchAlertBox(alertMessage);
								}
								
							};
							
							this.$scope.getTaskTypePermissionsForStartTask=function(taskTypeId,source){
								_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTaskTypePermissionsForStartTask"));
								_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",taskTypeId));
								_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",source));
								
								if(typeof _this.$scope.permissionService.getTaskTypePermissions(taskTypeId) =="undefined"){//dont load a permission twice
									_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url));
									_this.restClient.invoke(REST_URLS.USER_FUNCTIONAL_PRIVILEGES,
											function(response, status, headers,	config, $scope) {
													_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
													_this.$scope.permissionService.loadTaskTypePermissions(response);
													_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.UPDATE_INBOX_TASK_LIST));
													_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",source));
													_this.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED_FOR_START_TASK,null,source);
											
											},
											function(response, status, headers,	config, $scope) {
												_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.USER_FUNCTIONAL_PRIVILEGES.url).replace("{1}", JSON.stringify(response)));
												_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK_STATUS.replace("{0}", status));
												
												if(!_this.$scope.$$phase) {
													_this.$scope.$digest();
												}
												_this.$scope.gadgetService.partialsLoaderService.launchAlertBox(response);
											}, "",{"ids" : taskTypeId}, _this.$scope);
								}else{
										_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.TASK_TYPE_PERMISSION_LOADED_FORSTART_TASK));
										_this.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED_FORSTART_TASK,taskTypeId,source);
								}
							};
							
						this.$scope.whnLoadMoreData = function(){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","whnLoadMoreData"));
							_this.$scope.showMore = true;
							if( _this.$scope.whnPageNumber == undefined ){
								_this.$scope.whnPageNumber =1;
							}else{
								_this.$scope.whnPageNumber = _this.$scope.whnPageNumber +1;
							}
							_this.$scope.getWhnPageSize(false, true);
						};
							
						this.$scope.getPreferences = function(){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getPreferences"));
							var userPreferenceInput = [];
							
							userPreferenceInput.push({"preferenceName" : "showTaskProjectName","preferenceType":"sbpmPreferences"});
							userPreferenceInput.push({"preferenceName" : "showProcessProjectName","preferenceType":"sbpmPreferences"});
							userPreferenceInput.push({"preferenceName" : "showCaseProjectName","preferenceType":"sbpmPreferences"});
							userPreferenceInput.push({"preferenceName" : "caseManagementEnabled","preferenceType":"sbpmPreferences"});
							userPreferenceInput.push({"preferenceName" : "hasAdminRole","preferenceType":"sbpmPreferences"});
							userPreferenceInput.push({"preferenceName" : "workStreamHiddenTypes","preferenceType":"sbpmPreferences"});
							userPreferenceInput.push({"preferenceName" : "customisedCaseKeylinks","preferenceType":"sbpmPreferences"});
							userPreferenceInput.push({"preferenceName" : "TESource","preferenceType":"sbpmPreferences"});
							
							var data = {"userPreferenceInput" : userPreferenceInput};
							_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url));
							_this.restClient.invoke(REST_URLS.GET_MULTIPLE_USER_PREFRENECES,function(response){
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
								if(response){
									if(!_this.$scope.userPreferences){
										_this.$scope.userPreferences = {};
										
									}
									_this.$scope.userPreferences.showTaskProjectName = response.showTaskProjectName[0];
									_this.$scope.userPreferences.showProcessProjectName = response.showProcessProjectName[0];
									_this.$scope.userPreferences.showCaseProjectName = response.showCaseProjectName[0];
									_this.$scope.userPreferences.caseManagementEnabled= response.caseManagementEnabled[0];;
									_this.$scope.userPreferences.hasAdminRole = response.hasAdminRole[0];
									_this.$scope.userPreferences.teSource = response.TESource[0];
									
									
									_this.$scope.sharedService.setMultipleUserPreferences(response);
									_this.$scope.sharedService.workStreamHiddenTypes = JSON.parse(_this.$scope.sharedService.userPreferences.workStreamHiddenTypes);

									_this.$scope.tlmService.initTLMPagination();
									_this.$scope.initializeGlobalPermissions();
									
								}
								
							},function(response){
								_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
								_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url,"source":_this.$scope.instance});
							},PARAM_CONSTANTS.EMPTY,data);
						};	
						
						this.$scope.getSavedSearchPerProcess = function(pKey,callback,event){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getSavedSearchPerProcess"));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pKey").replace("{1}",pKey));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "callback").replace("{1}",callback));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "event").replace("{1}",event));
							
                               var requestFrom = pKey.replace("/","%2F");
                                    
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
                                                            callback(response,event.target,pKey);
                                                    }else if(callback == ""){
                                                            return reponse;
                                                    }
                                            },function(response,status,headers,config,$scope){
                									_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_SAVED_SEARCH.url).replace("{1}", JSON.stringify(response)));
                									_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK_STATUS.replace("{0}", status));
                                                    _this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.GET_SAVED_SEARCH.url,"source":_this.$scope.instance});
                                                    _this.$scope.processSavedSearch =[];
                                            },"","",_this.$scope,requestFrom);
                                    }
						};
						
						this.$scope.savedSearchPLMUpdateCallback= function(savedSearchResponse,element,pKey){
							_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","savedSearchPLMUpdateCallback"));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchResponse").replace("{1}",JSON.stringify(savedSearchResponse)));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "element").replace("{1}",element));
							_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pKey").replace("{1}",pKey));
							
				 	 	 	var savedSearchSelectionBox = jQuery(element).closest('.whn_panel_processtypes').find("select[id^='savedSearch-selection-plm-']");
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
						};
						
				this.$scope.hideCandyBar = function(source,key){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","hideCandyBar"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",source));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "key").replace("{1}",key));
					
					if(source == CANDYBARTYPE_CONSTANTS.PROCESSTYPE){
						_this.$scope.sharedService.workStreamHiddenTypes.hiddenProcessTypes.push(key);
					}else if(source == CANDYBARTYPE_CONSTANTS.TASKTYPE){
						_this.$scope.sharedService.workStreamHiddenTypes.hiddenTaskTypes.push(key);
					}else if(source == CANDYBARTYPE_CONSTANTS.CASETYPE){
						_this.$scope.sharedService.workStreamHiddenTypes.hiddenCaseTypes.push(key);
					}
					_this.$scope.sharedService.userPreferences.workStreamHiddenTypes = JSON.stringify(_this.$scope.sharedService.workStreamHiddenTypes);
					_this.$scope.sharedService.updatePreferences(PARAM_CONSTANTS.EMPTY, false);
					_this.$scope.refreshWhnData(false);
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","hideCandyBar"));
				};
				
				/**
				 * Unpin and hide the candybar
				 * @param pinType
				 * @parm pinned
				 * @param pinId (e.g->taskTypeID, ProcessKey or caseTypeID etc)
				 * @param source (e.g->task, process, case etc.)
				 */
				this.$scope.unpinAndHideCandyBar = function(pinType,pinned,pinId,source){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","unpinAndHideCandyBar"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pinType").replace("{1}",pinType));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pinned").replace("{1}",pinned));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pinId").replace("{1}",pinId));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",source));
					
					if(_this.$scope.utilService.isTrue(pinned)){
						_this.$scope.updatePin(pinType,pinned,pinId,_this.$scope.hideCandyBar,[source,pinId]);
					} else {
						var message = _this.$scope.config.geti18n()["SBPCORI1162"];
						_this.$scope.gadgetService.partialsLoaderService.launchAlertBox(message);
					}
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","unpinAndHideCandyBar"));
				};
				
				this.$scope.isCandyBarHidden = function(source,key){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","isCandyBarHidden"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",source));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "key").replace("{1}",key));
					
					if(source == CANDYBARTYPE_CONSTANTS.PROCESSTYPE){
						if(_this.$scope.sharedService.workStreamHiddenTypes.hiddenProcessTypes.indexOf(key) > -1){
							return true;
						}
					}else if(source == CANDYBARTYPE_CONSTANTS.TASKTYPE){
						if(_this.$scope.sharedService.workStreamHiddenTypes.hiddenTaskTypes.indexOf(key) > -1){
							return true;
						}
					}else if(source == CANDYBARTYPE_CONSTANTS.CASETYPE){
						if(_this.$scope.sharedService.workStreamHiddenTypes.hiddenCaseTypes.indexOf(key) > -1){
							return true;
						}
					}	
					
					return false;
				};
				
				this.$scope.hideActionMenuIfOpen = function(event){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","isCandyBarHidden"));
					_this.$scope.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "event").replace("{1}",event));
					var element = event.target;
					jQuery(element).closest(".whn_panel_tasktypes").find(".LMactionsMenu").hide();
				};
				
				this.$scope.fetchCaseKeyLinks = function (caseType){
					var scope=_this.$scope;
					scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","fetchCaseKeyLinks"));
					var caseTypeID = caseType.caseTypeID;
					var caseTypeName = caseType.caseTypeName;
					scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_CASE_KEYLINKS_METADATA.url));
					this.restClient.invoke(REST_URLS.GET_CASE_KEYLINKS_METADATA, function(response,status, headers, config,$scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_CASE_KEYLINKS_METADATA.url).replace("{1}", JSON.stringify(response)));
						if(!response.recordCount){
							scope.currentKeyLinks = [];
							scope.currentKeyLinks[0] = response.caseSavedSearches;
							scope.logger.debug("*****************************saved searches length not null*******************************");
						}else{
							scope.currentKeyLinks = response.caseSavedSearches;
						}
						
						scope.selectedKLs = [];
						var i=0;
						var currentSelectedKeyLinksTemp = [];
						
						var storedCaseKL = scope.sharedService.userPreferences['customisedCaseKeylinks'];
						if(!storedCaseKL)
							var selectedKeylinks = new Object();
						else
							var selectedKeylinks = JSON.parse(storedCaseKL);
						
						if(selectedKeylinks[caseTypeID] && selectedKeylinks[caseTypeID].size != 0){
							var selectedKeyLinksForType = selectedKeylinks[caseTypeID];
							
							var keyLinksMap = new Object();
							for(var i in selectedKeyLinksForType){
								if(selectedKeyLinksForType.hasOwnProperty(i)){
									keyLinksMap[selectedKeyLinksForType[i].name] = selectedKeyLinksForType[i];
								}
							}
							
							for(i=0;i<scope.currentKeyLinks.length;i++){
									if(keyLinksMap[scope.currentKeyLinks[i].savedSearchMetaData.displayValue] != undefined){
										scope.selectedKLs[scope.selectedKLs.length] = scope.currentKeyLinks[i].savedSearchMetaData.displayValue+"-1";
										currentSelectedKeyLinksTemp[currentSelectedKeyLinksTemp.length] = keyLinksMap[scope.currentKeyLinks[i].savedSearchMetaData.displayValue];
										if(currentSelectedKeyLinksTemp.length == 5){
											break;
										}
								}
							}					
						}
						scope.originalKLs = angular.copy(scope.selectedKLs);
						
						var cnt=1;
						while(currentSelectedKeyLinksTemp.length!=5){
							currentSelectedKeyLinksTemp[currentSelectedKeyLinksTemp.length] = {name:"",isSelected:true,keyLinkIcon:"ck-icon-tab-fill-std",counter:cnt++};
						}
						scope.currentSelectedKeyLinks = currentSelectedKeyLinksTemp;
						scope.currentcaseTypeID = caseTypeID;
						scope.currentcaseTypeName = 'Customize Case Keylinks - ' + caseTypeName;
						scope.dupKeyErrorMsg = false;
						scope.disableSave = true;
						scope.caseToBeSaved = caseType;
						jQuery("#case_key-links-customization-gadget").modal('show');
						jQuery("#case_key-links-customization-gadget").load(jQuery(this),function(){
							jQuery(".btn-group").unbind("change").bind("change",function(e){
								console.log(e);
							})
						});
						
					}, function(response,status, headers, config,$scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_CASE_KEYLINKS_METADATA.url).replace("{1}", JSON.stringify(response)));
					},"","",scope,caseType.caseTypeID);
					scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","fetchCaseKeyLinks"));
				};
				
				this.$scope.saveCaseKeyLinks = function(){
					var scope=_this.$scope;
					scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","saveCaseKeyLinks"));
					
					if(!scope.sharedService.userPreferences['customisedCaseKeylinks'])
						var klPreferences = new Object();
					else
						var klPreferences = JSON.parse(scope.sharedService.userPreferences['customisedCaseKeylinks']);
					if(klPreferences[scope.caseToBeSaved.caseTypeID] == undefined)
						klPreferences[scope.caseToBeSaved.caseTypeID] = new Object();
					
					for(var i=0;i<scope.currentSelectedKeyLinks.length;i++){
						if(scope.currentSelectedKeyLinks[i].name.trim().length>0){
							scope.currentSelectedKeyLinks[i]["isSelected"] = true;
						}
					}
					klPreferences[scope.caseToBeSaved.caseTypeID] = scope.currentSelectedKeyLinks;
					scope.sharedService.updateUserPreference("customisedCaseKeylinks", JSON.stringify(klPreferences), "sbpmPreferences");
					scope.showCLMKeyLinks(scope.caseToBeSaved);
					scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","saveCaseKeyLinks"));
				};
				
				/**
				 * Candybar selected action
				 * @param candybarData
				 * @param isExpanded
				 */
				this.$scope.candybarSelected = function(candybarData,isExpanded){
					if(isExpanded){
						_this.$scope.eventBus.fireEvent(EventConstants.WORKSTREAM_CANDYBAR_SELECTED,candybarData,_this.$scope.getCandybarType(candybarData));
					}
				};
				
				/**
				 * Get candybar-type from candybardata
				 * @param  candybarData
				 */
				this.$scope.getCandybarType = function(candybarData){
					if(candybarData['@type']){
						switch(candybarData['@type']){
						case 'processTask':
							return CANDYBARTYPE_CONSTANTS.PROCESSTYPE;
						case 'taskType':
							return CANDYBARTYPE_CONSTANTS.TASKTYPE;
						case 'caseType':
							return CANDYBARTYPE_CONSTANTS.CASETYPE;
						}
					} else if(candybarData['processTask']){
						//for tasktypes-candybars inside process candybars
						return CANDYBARTYPE_CONSTANTS.TASKTYPE;
					}
					return "";
				};
								
	       }catch(exception){
	    	   _this.$scope.logger.error("Gadget Exception in defineScope block of workStream_0EC66CEA_FFD7_1033_A752_1_Controller: "+exception);
	       }  
       },
});
/*
* Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
*/
workStream_0EC66CEA_FFD7_1033_A752_1_Controller.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','config','PermissionService','GadgetService','ProcessService', 'TLMService', 'CaseService', 'RootService','SharedService','LocalizationService','UtilService','AppspaceUtilityService'];