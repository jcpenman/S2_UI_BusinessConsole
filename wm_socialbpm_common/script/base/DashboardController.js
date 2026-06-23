
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var DashboardController = BaseController.extend({
	restClient : null,
	eventBus : null,
	/**
	 * Initialize Dashboard Controller
	 * 
	 */
	init : function(scope,rootScope,RestServiceProvider, EventBus, route,routeParams,$location,gadgetService,UtilService,SharedService,$log,PartialsLoaderService,GadgetLazyLoader, PermissionService) {
		this._super(scope, EventBus,RestServiceProvider);

		this.$scope = scope;
		this.restClient = RestServiceProvider;
		this.eventBus = EventBus;
		scope.$log = $log;
		scope.sharedService = SharedService;
		scope.partialsLoaderService = PartialsLoaderService;
   	    scope.instance = "DashboardController";
		scope.logger = scope.$log.getInstance(scope.instance, scope.sharedService.getLogLevel());
		scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
		scope.restClient = RestServiceProvider;
		scope.$location=$location;
		scope.inboxName = "Task Inbox";
		scope.caseInboxName = "Case Inbox";
		scope.rootScope=rootScope;
		scope.routeParams = routeParams;
		var dashboardId = routeParams.dashboardId;
		console.log(dashboardId);
		scope.dashboardId=dashboardId;
		scope.appspaceUserAlias = "";	//original appspace alias
		scope.appspaceDbID = "";		//original appspace dbID
		scope.activeDashboard= "Dashboard";
		scope.gadgetService = gadgetService;
		scope.utilService = UtilService;
		scope.sharedService = SharedService;
		scope.gadgetLazyLoader = GadgetLazyLoader;
		scope.permissionService = PermissionService;
		
		var customDashboardsTitle = scope.sharedService.getUserPreferenceByName("customDashboardsTitle");
		/*scope.appSpaceLabel = scope.utilService.isEmpty(customDashboardsTitle) ? scope.i18n.SBPCORI0588 : customDashboardsTitle;*/
		
		this.$scope.$on("localizeResourcesUpdated", function(event,object){
			scope.$apply(function(){
				scope.i18n = LocalizationService.dictionary;
			});
			scope.appSpaceLabel = scope.utilService.isEmpty(customDashboardsTitle) ? scope.i18n.SBPCORI0588 : customDashboardsTitle;
		});
		
		if(LocalizationService.dictionary){
			scope.$apply(function(){
				scope.i18n = LocalizationService.dictionary;
			});
			scope.appSpaceLabel = scope.utilService.isEmpty(customDashboardsTitle) ? scope.i18n.SBPCORI0588 : customDashboardsTitle;
		}

		scope.dashboardFilters = {
		        search: ''
		    };
		
		if(dashboardId==="new"){
			var newDashboardConfig = {
					"dashboardTitle" : "",
					"dashboardDisplayName": "",
					"dashboardTitles": [],
					"structure" : "6-6",
					"showCreateMode":true,
					"isInternal" : false,
					"maxGadgets":scope.userPreferences.maxGadgetsInDashboard,
					  addTemplateUrl : "/wmbcgadgets/gadget-framework/framework/partials/custom-dashboard-addwidget.html",      
				      titleTemplateUrl : "/wmbcgadgets/gadget-framework/framework/partials/custom-dashboard-title.html",
				      editTemplateUrl: "/wmbcgadgets/gadget-framework/framework/partials/custom-dashboard-edit.html",
				      createTemplateUrl: "/wmbcgadgets/gadget-framework/framework/partials/custom-dashboard-create.html",
				}
			if(scope.$location.search().title.trim().length>0){
				newDashboardConfig.dashboardTitle = scope.$location.search().title.trim();
			}
			scope.$location.search("title",null);
			scope.dashboardConfig=newDashboardConfig;
			scope.newDashboard = true;
		}else if(dashboardId){
			scope.newDashboard = false;
			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_DASHBOARDS.url));
			
			var fileToLoad = ['/wmbcgadgets/script/gadgets.js?appspaceID='+dashboardId];
				scope.restClient.invoke(REST_URLS.GET_DASHBOARDS, function(response,status, headers, config,scope) {
					scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.GET_DASHBOARDS.url).replace("{1}", JSON.stringify(response)));
					scope.appSpaceLabel = response.dashboardList.dashboardTitle;
					if(!response.dashboardList && response.dashboardGroupList){
						scope.dashboards = response;
						if(response.dashboardGroupList || response.dashboardGroupList.dashboardList){
							scope.dashboardExists = true;
						}
						return;
					}else if(!response.dashboardGroupList && !response.dashboardList){
						scope.dashboardExists = false;
						return;
					}
					var dashboardConfig = JSON.parse(response.dashboardList.dashboardInfo);
					if(!dashboardConfig.maxGadgets && scope.userPreferences && scope.userPreferences.maxGadgetsInDashboard){
						dashboardConfig.maxGadgets=scope.userPreferences.maxGadgetsInDashboard;
					}
					if(scope.userPreferences && scope.userPreferences.maxGadgetsInDashboard){
						dashboardConfig.maxGadgets= scope.userPreferences.maxGadgetsInDashboard;
					}
					
					/*dashboardConfig.editable = scope.utilService.isTrue(response.accessPermission.canEdit) ? true :false;
					dashboardConfig.deletable = scope.utilService.isTrue(response.dashboardPermissions.canDelete) ? true :false;*/
					
					dashboardConfig.accessPermission = response.dashboardList.accessPermission;
					dashboardConfig.groupInfo ={};
					dashboardConfig.groupInfo.groupName = response.groupName;
					dashboardConfig.groupInfo.dbID = response.dbID;
					dashboardConfig.groupInfo.accessPermission = response.accessPermission;
					dashboardConfig.dbID = dashboardId;
					dashboardConfig.dashboardTitles = scope.utilService.convertObjectToArray(response.dashboardList.dashboardTitles);
					
						
					
					scope.appspaceUserAlias = dashboardConfig.userAlias;
					if(response.dashboardList && response.dashboardList.dbID){
						scope.appspaceDbID = response.dashboardList.dbID;
					}
					
					if(scope.routeParams.editMode=='true' && scope.utilService.isTrue(dashboardConfig.accessPermission.canEdit)){
						dashboardConfig.showEditMode=true;
					}
					
					//Gadget LazyLoad
					scope.gadgetLazyLoader.load(ENTITY_TYPE.APPSPACE_DBID,dashboardId).then(function(){						
						dashboardConfig.dashboardTitles.forEach( function(value, key, map) {
							if(value.language == scope.userPreferences.currentUserLocale ) {
									dashboardConfig.dashboardDisplayName = value.title;
							}
						});
						if(dashboardConfig.dashboardDisplayName === undefined) {
							dashboardConfig.dashboardDisplayName = dashboardConfig.dashboardTitle;						
					}
						scope.dashboardConfig=dashboardConfig;
						scope.eventBus.fireEvent(EventConstants.DASHBOARD_CONFIG_LOADED,scope.dashboardConfig);
					},function(reason){
						scope.eventBus.fireEvent(NotificationConstants.ERROR,reason.message);
						console.log(reason.message);
					});
					
			}, function(response,status, headers, config,scope) {
				scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.GET_DASHBOARDS.url).replace("{1}", JSON.stringify(response)));
				if(response && response.message && response.message.length>0){
					scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":response.message,"source":scope.instance} );
				}else{
					scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.GET_DASHBOARDS.url,"source":scope.instance});
				}
			},"","",scope,dashboardId);
		}else{
			var parameters = [{name : "properties",value :QUERY_CONSTANTS.DASHBOARD_DEFAULT_PARAMS}];
			this.restClient.invoke(REST_URLS.GET_DASHBOARDS_LIST, function(response,status, headers, config,scope) {
				if(!response.dashboardList && response.dashboardGroupList){
					scope.dashboards = response;
					if(response.dashboardGroupList || response.dashboardGroupList.dashboardList){
						scope.dashboardExists = true;
						scope.sharedService.getDashboardList(scope.carouselInit);
					}
					return;
				}else if(!response.dashboardGroupList && !response.dashboardList){
					scope.dashboardExists = false;
					return;
				}
					
			}, function(response,status, headers, config,scope) {
				if(response && response.message && response.message.length>0){
					scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":response.message,"source":scope.instance});
				}else{
					scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.GET_DASHBOARDS.url,"source":scope.instance});
				}
			},parameters,"",scope,dashboardId);
		}
		
		scope.$on('$locationChangeStart', function(event) {
			scope.partialsLoaderService.closeTaskDetailsModal();
			scope.partialsLoaderService.closeProcessDetailsModal();
			scope.partialsLoaderService.closeTaskInstanceCustomizationModal();
		}); 
		scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
	},
	
	defineScope : function() {
		var _this = this;
		
		this.$scope.instance = "DashboardController";
		var scope=this.$scope;
		
		
		this.$scope.carouselInit = function(){
			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","carouselInit"));
			var slides = _this.$scope.slides = [];
			var tempArray = [];
			var k = 0, z = 0, x = 0;
			for(var i = 0; i < _this.$scope.sharedService.dashboardContainer.dashboardGroupList.length ; i++){
				for(var j = 0 ; j < _this.$scope.sharedService.dashboardContainer.dashboardGroupList[i].dashboardList.length ; j++){
					var dashboardTitle = _this.$scope.sharedService.dashboardContainer.dashboardGroupList[i].dashboardList[j].dashboardTitle;
					if(dashboardTitle != 'true' && dashboardTitle !== undefined){
						var temp = new Object();
						temp.groupName = _this.$scope.sharedService.dashboardContainer.dashboardGroupList[i].groupName;
						temp.dashboardTitle = _this.$scope.sharedService.dashboardContainer.dashboardGroupList[i].dashboardList[j].dashboardTitle;
						temp.dashboardDisplayName = _this.$scope.sharedService.dashboardContainer.dashboardGroupList[i].dashboardList[j].dashboardDisplayName;
						temp.dbId = _this.$scope.sharedService.dashboardContainer.dashboardGroupList[i].dashboardList[j].dbID;
						temp.id = k++;
						if(temp.groupName == '@root')
							temp.groupName = "Default Group"
						if(z == 3){
							z = 0;
							tempArray.id=x++;
							slides.push(tempArray);
							tempArray = [];
							tempArray[z++] = temp;
						}else{
							tempArray[z++] = temp;
						}
						
					}
				}
			}
			if(tempArray.length > 0){
				slides.push(tempArray);
			}
			slides.total = k;
			_this.$scope.slides = slides;
			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","carouselInit"));
		};
		
		this.$scope.getInboxList = function() {
			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getInboxList"));
			_this.$scope.restClient.invoke(REST_URLS.TASK_INBOX_GET, function(response,status, headers, config) {
				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.TASK_INBOX_GET.url).replace("{1}", JSON.stringify(response)));
				_this.$scope.inboxList=response;
					
			}, function(response,status, headers, config,$scope) {
				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.TASK_INBOX_GET.url).replace("{1}", JSON.stringify(response)));
				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.TASK_INBOX_GET.url,"source":_this.$scope.instance});
			});
			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getInboxList"));
		};
		
		this.$scope.getCaseInboxList = function() {
			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCaseInboxList"));
			var pathParam = CANDYBARTYPE_CONSTANTS.CASETYPE;
			_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CANDYBARS_GET.url));
			_this.restClient.invoke(REST_URLS.CANDYBARS_GET, function(response,status, headers, config) {
				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.CANDYBARS_GET.url).replace("{1}", JSON.stringify(response)));
				var caseCBs = response.caseTypeCandybars;
				_this.$scope.caseInboxList = [];
				for(var i in caseCBs)
					if(caseCBs.hasOwnProperty(i))
						_this.$scope.caseInboxList.push(caseCBs[i].candybarType);
			}, function(response,status, headers, config) {
				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.CANDYBARS_GET.url).replace("{1}", JSON.stringify(response)));
				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.CANDYBARS_GET.url,"source":_this.$scope.instance});
			},"","","", pathParam);
			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getCaseInboxList"));
		};
		
		this.$scope.getDashboardGroupName = function(){
			_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getDashboardGroupName"));
			_this.$scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.DASHBOARD_GROUP_NAME.url));
			_this.restClient.invoke(REST_URLS.DASHBOARD_GROUP_NAME,function(response,status,headers,config){
				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.DASHBOARD_GROUP_NAME.url).replace("{1}", JSON.stringify(response)));
				_this.$scope.dashboardGroupNames = response.dashboardList;
				var dashboardGroupNames=[];
				for(var i=0;i<_this.$scope.dashboardGroupNames.length;i++){
					dashboardGroupNames.push(_this.$scope.dashboardGroupNames[i].groupName);
				}
				_this.eventBus.fireEvent(GADGET_EVENTS.BC_DASHBOARD_GROUP_NAME_LOADED,dashboardGroupNames);
			},function(response,status,headers,config){
				_this.$scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.DASHBOARD_GROUP_NAME.url).replace("{1}", JSON.stringify(response)));
				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.DASHBOARD_GROUP_NAME.url,"source":_this.$scope.instance});
			});
		};
		_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getDashboardGroupName"));
	},
	
	defineListeners : function() {
		this._super();
		var scope=this.$scope;
		this.$scope.$on(GADGET_EVENTS.BC_DASHBOARD_CHANGED, function (event, name, model, isBCDashboard) {
			
			if(isBCDashboard != true && isBCDashboard != "true"){
			//if(model.isInternal == false || model.isInternal == "false"){
				var dashboardId=scope.dashboardId;
				var widgetJSON = {};
				widgetJSON.dashboardTitle=model.dashboardTitle;
				widgetJSON.dashboardTitles=model.dashboardTitles;
				widgetJSON.dashboardDisplayName=model.dashboardDisplayName;
				//widgetJSON.groupName = model.groupName;
				widgetJSON.structure = model.structure;
				widgetJSON.isInternal = model.isInternal;
				var dashboardInfo = JSON.stringify(model);
				widgetJSON.dashboardInfo=dashboardInfo;
				widgetJSON.userAlias = model.userAlias;
				widgetJSON.dashboardTypes = model.dashboardTypes;
				var dashboardGroup = {};
				dashboardGroup.groupName = model.groupName;
				dashboardGroup.dashboardList = [widgetJSON];
				
				if(scope.newDashboard){
					scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CREATE_DASHBOARD.url));
					scope.restClient.invoke(REST_URLS.CREATE_DASHBOARD, function(response,status, headers, config,scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.CREATE_DASHBOARD.url).replace("{1}", JSON.stringify(response)));
						var createdDBID = (response && response.dashboardList && response.dashboardList.dbID)?response.dashboardList.dbID :"";
						scope.$location.path("/apps/"+createdDBID).search('editMode','true');
						scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.CREATE_APPSPACE_SUCCESS_NOTIFICATION);
					}, function(response,status, headers, config,scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.CREATE_DASHBOARD.url).replace("{1}", JSON.stringify(response)));
						scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.CREATE_DASHBOARD.url,"source":scope.instance});
						if(response && response.message && response.message.length >0){
							scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":response.message,"source":scope.instance});
						}
					},"",dashboardGroup,scope);
				}else{
					var isAppspaceAliasUsed = false;
					var isAppspaceAliasChanged = false;
					var oldAppspacePath = scope.$location.path();
					if(!scope.utilService.isEmpty(scope.appspaceUserAlias) && oldAppspacePath.indexOf(scope.appspaceUserAlias)>=0){//means appspace accessed from alias
						widgetJSON.dbID = scope.appspaceDbID;
						isAppspaceAliasUsed = true;
						if(scope.appspaceUserAlias != widgetJSON.userAlias){//means appspace alias has been changed
							isAppspaceAliasChanged = true;
						}
					} else {
						widgetJSON.dbID = scope.dashboardId;
					}
					
					scope.$location.search('editMode',null);
					scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.UPDATE_DASHBOARD.url));
					scope.restClient.invoke(REST_URLS.UPDATE_DASHBOARD, function(response,status, headers, config,scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.UPDATE_DASHBOARD.url).replace("{1}", JSON.stringify(response)));
						scope.dashboardConfig =JSON.parse(response.dashboardList.dashboardInfo);
						if(isAppspaceAliasUsed && isAppspaceAliasChanged){//re-direct to new appspace alias
							var rootAppspacePath = oldAppspacePath.substring(0,oldAppspacePath.indexOf(scope.appspaceUserAlias));
							scope.$location.path(rootAppspacePath+widgetJSON.userAlias);
						}
						scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.UPDATE_APPSPACE_SUCCESS_NOTIFICATION);
					}, function(response,status, headers, config,scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.UPDATE_DASHBOARD.url).replace("{1}", JSON.stringify(response)));
						scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.UPDATE_DASHBOARD.url,"source":scope.instance});
					},"",dashboardGroup,scope);
				}
			}
		});
		
		this.$scope.$on(GADGET_EVENTS.BC_DASHBOARD_CLONE, function (event, name, model) {
			    scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", GADGET_EVENTS.BC_DASHBOARD_CLONE));
				var dashboardId=scope.dashboardId;
				var widgetJSON = {};
				widgetJSON.dashboardTitle=model.dashboardTitle;
				//widgetJSON.groupName = model.groupName;
				widgetJSON.structure = model.structure;
				widgetJSON.isInternal = model.isInternal;
				var dashboardInfo = JSON.stringify(model);
				widgetJSON.dashboardInfo=dashboardInfo;
				widgetJSON.userAlias = model.userAlias;
				widgetJSON.dashboardTypes = model.dashboardTypes;
				var dashboardGroup = {};
				dashboardGroup.groupName = model.groupName;
				dashboardGroup.dashboardList = [widgetJSON];

					scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.CREATE_DASHBOARD.url));
					scope.restClient.invoke(REST_URLS.CREATE_DASHBOARD, function(response,status, headers, config,scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.CREATE_DASHBOARD.url).replace("{1}", JSON.stringify(response)));
						var createdDBID = (response && response.dashboardList && response.dashboardList.dbID)?response.dashboardList.dbID :"";
						scope.$location.path("/apps/"+createdDBID);
						scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.CREATE_APPSPACE_SUCCESS_NOTIFICATION);
					}, function(response,status, headers, config,scope) {
						scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.CREATE_DASHBOARD.url).replace("{1}", JSON.stringify(response)));
						scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.CREATE_DASHBOARD.url,"source":scope.instance});
						if(response && response.message && response.message.length >0){
							scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":response.message,"source":scope.instance});
						}
					},"",dashboardGroup,scope);
		});
			
		this.$scope.$on(GADGET_EVENTS.BC_DASHBOARD_DELETED, function (event, name, model) {
			if(model.isInternal == false || model.isInternal == "false"){
			  var dashboardId=scope.dashboardId;
			  scope.newDashboard = false;
				var dashboardParams = {
						"dashboardID" : dashboardId,
						"dashboardName" : model.dashboardTitle,
						"type" : "dashboard"
					};
			  	scope.sharedService.deleteDashboard(dashboardParams);
			}
		});
		
		// Event handling to update Assigned Apppace UserPrefference
		this.$scope.$on(GADGET_EVENTS.UPDATE_LANDING_PAGE, function(event, name, payload){
			scope.sharedService.updateMultipleUserPreference(payload, true); 
		});
		
		
		this.$scope.$on(GADGET_EVENTS.BC_DASHBOARD_CHECK_DUPLICATE_NAME, function (event, name, model) {
			scope.model=model;
			var dashboard = {};
			dashboard.dashboardTitle=model.dashboardTitle;
			dashboard.userAlias = model.dashboardAlias;
			var dashboardGroup = {};
			dashboardGroup.groupName = scope.utilService.isEmpty(model.groupName) ? "" : model.groupName;
			dashboardGroup.dashboardList = [dashboard];
			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.DASHBOARD_CHECK_NAME.url));
			scope.restClient.invoke(REST_URLS.DASHBOARD_CHECK_NAME, function(response,status, headers, config,scope) {
				scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.DASHBOARD_CHECK_NAME.url).replace("{1}", JSON.stringify(response)));
				if(response.message=="true"){
					scope.checkDashboardDuplicateAlias(dashboardGroup);
				}else{
					scope.rootScope.$broadcast(GADGET_EVENTS.BC_DASHBOARD_DUPLICATE_NAME,name, scope.model);
				}
				
			}, function(response,status, headers, config,scope) {
				scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.DASHBOARD_CHECK_NAME.url).replace("{1}", JSON.stringify(response)));
				if(response && response.message && response.message.length > 0){
					scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":response.message,"source":scope.instance});
				}else{
					scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.DASHBOARD_CHECK_NAME.url,"source":scope.instance});
				}
			},"",dashboardGroup,scope);
  		});
		
		this.$scope.$on(GADGET_EVENTS.BC_DASHBOARD_CHECK_DUPLICATE_ALIAS, function(event, name, model,isBCDashboard){
			scope.model=model;
			var dashboard = {};
			dashboard.dashboardTitle=model.dashboardTitle;
			dashboard.userAlias = model.dashboardAlias;
			var dashboardGroup = {};
			dashboardGroup.groupName = scope.utilService.isEmpty(model.groupName) ? "" : model.groupName;
			dashboardGroup.dashboardList = [dashboard];		
			
			scope.checkDashboardDuplicateAlias(dashboardGroup,isBCDashboard);
		});
		
		this.$scope.$on(GADGET_EVENTS.BC_DELETE_APPSPACE_LAYOUT,function(event,layoutID){
			layoutID = layoutID +""; // convert to String
			scope.restClient.invoke(REST_URLS.DELETE_APPSPACE_LAYOUT,function(response,status,headers,config){
				if(response && response.message){
					scope.eventBus.fireEvent(NotificationConstants.SUCCESS,response.message);
					scope.rootScope.$broadcast(GADGET_EVENTS.BC_LAYOUT_DELETED);
				}
			},function(response,status,headers,config){
				scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.DELETE_APPSPACE_LAYOUT.url,"source":scope.instance});
			},null ,null, null, layoutID);
		});
		
		
		this.$scope.checkDashboardDuplicateAlias = function(dashboardGroup,isBCDashboard){

			scope.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.DASHBOARD_CHECK_ALIAS.url));
			scope.restClient.invoke(REST_URLS.DASHBOARD_CHECK_ALIAS, function(response,status, headers, config,scope) {
				scope.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}",REST_URLS.DASHBOARD_CHECK_ALIAS.url).replace("{1}", JSON.stringify(response)));
				if(!response.duplicateAliases){
					scope.rootScope.$broadcast(GADGET_EVENTS.BC_DASHBOARD_VALID_NAME, name, scope.model,isBCDashboard);
				}else{
					scope.model.duplicateAliases = [response.duplicateAliases];
					scope.rootScope.$broadcast(GADGET_EVENTS.BC_DASHBOARD_DUPLICATE_ALIAS,name, scope.model);
				}
				
			}, function(response,status, headers, config,scope) {
				scope.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}",REST_URLS.DASHBOARD_CHECK_ALIAS.url).replace("{1}", JSON.stringify(response)));
				if(response && response.message && response.message.length > 0){
					scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":response.message,"source":scope.instance});
				}else{
					scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.DASHBOARD_CHECK_ALIAS.url,"source":scope.instance});
				}
			},"",dashboardGroup,scope);
			
		};
		
		this.$scope.$on('adfDashboardCreateCancelled', function (event, name, model) {
			scope.$location.path("/");
  		});
		
		this.$scope.$on(GADGET_EVENTS.BC_DASHBOARD_EDIT_MODE_CANCELLED,function(event,name,model){
			scope.$location.search("editMode",null);
		});
		
		this.$scope.$on(GADGET_EVENTS.BC_DASHBOARD_SET_LANDING_PAGE, function (event, name, model) {
			scope.setDashboardLandingPageURL();
  		});
		
		this.$scope.$on(GADGET_EVENTS.BC_DASHBOARD_RESET_LANDING_PAGE, function (event, name, model) {
			scope.resetDashboardLandingPageURL();
  		});
		
		this.$scope.$on(GADGET_EVENTS.BC_DASHBORD_CONFIGURE,function(event,name,model){
			scope.getDashboardGroupName();
		});
		
	},
	
	/**
	 * Triggered when controller is about to be destroyed, clear all remaining
	 * values.
	 */
	destroy : function(event) {
		this.$scope.$on('$destroy', this.destroy.bind(this));
	},
	
	_handleEvents:function(eventType,payload,context){
		var _this = this;
		switch(eventType){
				
		}
	}
	
	
	

});
DashboardController.$inject = [ '$scope','$rootScope', 'RestServiceProvider', 'EventBus' ,'$route', '$routeParams','$location', 'GadgetService','UtilService','SharedService','$log','PartialsLoaderService','GadgetLazyLoader', 'PermissionService'];