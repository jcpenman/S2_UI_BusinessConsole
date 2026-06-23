
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var AdminTabController = BaseController.extend({

			init : function(scope, RestServiceProvider, EventBus, timeout,SharedService,UtilService,log, PartialsLoaderService) {
				this._super(scope, EventBus, RestServiceProvider);
				this.restClient = RestServiceProvider;
				this.eventBus = EventBus;
				this.$scope.partialsLoaderService = PartialsLoaderService;
				//this.getPreferences(this.eventBus, this.$scope);
				this.$scope.scope = this.$scope;
				
				this.$scope.sharedService = SharedService;
				this.$scope.utilService = UtilService;
				
				this.$scope.defaultLandingPage ="";
				
				this.$scope.sharedService.getDashboardList();

				scope.timeout=timeout;
				this.$scope.logger= log.getInstance(this.$scope.instance, this.$scope.sharedService.getLogLevel());
				this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
			}, 

			/**
			 * @Override
			 */
			defineListeners : function() {
				this._super();
			},
			
			destroy : function() {
				this._super();
				var _this = this;
				
				this.$scope.timeout(function(){
					_this.$scope.sharedService.resetPreferences();
				}, 10);
			},

			defineScope : function() {
				var _this = this;
				this.$scope.instance = "AdminTabController";
				this.$scope.restClient = this.restClient;
				this.$scope.eventBus = this.eventBus;
				this.$scope.scope = this.$scope;
				
				this.$scope.$on('DashbaordListLoaded', function() {
					_this.$scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}","DashbaordListLoaded"));
					_this.$scope.updateDashboardListSelection();
	        	});
				
				this.$scope.updateDashboardListSelection = function(){
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "updateDashboardListSelection"));
					var landingPageURL = _this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.DEFAULT_LANDING_PAGE_URL);
					var landingPageDBID ="";
					if(!_this.$scope.utilService.isEmpty(landingPageURL)){
						var splittedString = landingPageURL.split("/");
						landingPageDBID = splittedString.length > 2 ?  splittedString[splittedString.length-2] : "";
					}
					_this.$scope.logger.debug("Default landing page value(landingPageDBID):\t"+ landingPageDBID);
					jQuery("#defaultLandingPage").val(landingPageDBID);
					_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateDashboardListSelection"));
				};
				
				this.$scope.addTags = function (inboxName) {
					if(_this.$scope.sharedService.acceptMultipleTimesTaskTypes === null){
						_this.$scope.sharedService.acceptMultipleTimesTaskTypes = [];
					}
					_this.$scope.sharedService.acceptMultipleTimesTaskTypes.push(inboxName);
					//if(_this.$scope.sharedService.userPreferences.acceptMultipleTimes === null){
					//	_this.$scope.sharedService.userPreferences.acceptMultipleTimes = [];
					//} else if (typeof _this.$scope.sharedService.userPreferences.acceptMultipleTimes === 'string' || _this.$scope.sharedService.userPreferences.acceptMultipleTimes instanceof String){
					//	_this.$scope.sharedService.userPreferences.acceptMultipleTimes = [_this.$scope.sharedService.userPreferences.acceptMultipleTimes];
					//}
					_this.$scope.sharedService.userPreferences.acceptMultipleTimes= _this.$scope.sharedService.acceptMultipleTimesTaskTypes.toString();
				};

				this.$scope.deleteTags = function (inboxName) {
					var index = _this.$scope.sharedService.acceptMultipleTimesTaskTypes.indexOf(inboxName);
					_this.$scope.sharedService.acceptMultipleTimesTaskTypes.splice(index, 1);
					_this.$scope.sharedService.userPreferences.acceptMultipleTimes= _this.$scope.sharedService.acceptMultipleTimesTaskTypes.toString();
				};

			     this.$scope.updateAdminPref = function(){
			    	_this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "updateAdminPref"));
	    			_this.$scope.sharedService.userPreferences.defaultLandingPage = "/apps/" + jQuery("#defaultLandingPage").val() + "/"; 
	    			_this.$scope.sharedService.updatePreferences(undefined,true); 
	    			_this.$scope.sharedService.canViewInbox();
                    _this.$scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateAdminPref"));
			     };
			     
			     this.$scope.resetDefaultLandingPage = function(){
			    	 _this.$scope.assignedAppSpaces = JSON.parse(_this.$scope.sharedService.getUserPreferenceByName("assignedAppSpaces"));
			    	 _this.$scope.keys = (_this.$scope.assignedAppSpaces != null) ? Object.keys(_this.$scope.assignedAppSpaces) : [];
			    	 _this.$scope.selectedDirectory = {"byUsers" : "Users, Groups or Roles", "byAppSpaces" : "AppSpace Alias"};
			    	 _this.$scope.selectedValue = "byUsers";
			    	 _this.$scope.viewUserTable = true;
			    	 _this.$scope.searchPlaceHolder = _this.$scope.sharedService.i18n.SBPCORI1049; 
			    	 _this.$scope.partialsLoaderService.launchResetLandingPageModal(_this.$scope);
			     };
			     
			     this.$scope.updateSelectedValue = function(value){
			    	 _this.$scope.selectedValue = value;		
			    	 _this.$scope.assigneeSearch = "";
			    	 _this.$scope.appSpaceValues = [];
			    	 _this.$scope.keys = [];
			    	 _this.$scope.viewTable = false;
			    	 if(value == "byUsers"){
			    		 _this.$scope.searchPlaceHolder = _this.$scope.sharedService.i18n.SBPCORI1049; 
			    	 } else {
			    		 _this.$scope.searchPlaceHolder = "Enter AppSpace Alias";
			    		 _this.$scope.convertAssignedAppspacesObj();
			    	 }
			     };
			     
			     this.$scope.searchValue = function(){
			    	 if(_this.$scope.selectedValue == "byUsers" && _this.$scope.assigneeSearch && _this.$scope.assigneeSearch != ""){
			    		 _this.$scope.firstColumn = _this.$scope.sharedService.i18n.SBPCORI1036+", "+_this.$scope.sharedService.i18n.SBPCORI0238+", "+_this.$scope.sharedService.i18n.SBPCORI0239;
			    		 _this.$scope.secondColumn = _this.$scope.sharedService.i18n.SBPCORI0588+" "+_this.$scope.sharedService.i18n.SBPCORI0685;
			    		 _this.$scope.keys = (_this.$scope.assignedAppSpaces != null) ? Object.keys(_this.$scope.assignedAppSpaces) : [];
			    		 _this.$scope.viewTable = true; 
			    		 _this.$scope.viewUserTable = true;
			    	 }else if(_this.$scope.selectedValue == "byAppSpaces" && _this.$scope.assigneeSearch && _this.$scope.assigneeSearch != ""){
			    		 _this.$scope.firstColumn = _this.$scope.sharedService.i18n.SBPCORI0588+" "+_this.$scope.sharedService.i18n.SBPCORI0685;
			    		 _this.$scope.secondColumn = _this.$scope.sharedService.i18n.SBPCORI1036+", "+_this.$scope.sharedService.i18n.SBPCORI0238+", "+_this.$scope.sharedService.i18n.SBPCORI0239;
			    		 _this.$scope.viewTable = true; 
			    		 _this.$scope.viewUserTable = false;
			    	 }else{
			    		 _this.$scope.viewTable = false;
			    		 }
			     };
			     
			     this.$scope.monitorCheckbox = function(){
			    	 
			    	 console.log("Hello");
			     };
			     
			     this.$scope.convertAssignedAppspacesObj = function(){
			    	 var assignedAppSpacesObj = _this.$scope.assignedAppSpaces;
			    	 _this.$scope.appSpacekeys = Object.keys(assignedAppSpacesObj);
			    	 _this.$scope.appSpaceValues = Object.values(assignedAppSpacesObj);
			     };
			     
			     this.$scope.getAppSpacekeys = function(index){
			    	 return _this.$scope.appSpacekeys[index];
			     };
			     
			     this.$scope.updateAssignedAppSpaces = function(selectedKeys){
			    	 var objAssignedAppSpaces = _this.$scope.assignedAppSpaces;
			    	 for(var i = 0 ; i < selectedKeys.length ; i++){
			    		 var key = selectedKeys[i];
			    		 delete objAssignedAppSpaces[key];
			    	 }
			    	 _this.$scope.partialsLoaderService.closeResetLandingPageModal();
			    	 _this.$scope.userPreferences.assignedAppSpaces = JSON.stringify(objAssignedAppSpaces);
			    	 _this.$scope.updatePreferences();
			     }
				
			},

		});

AdminTabController.$inject = [ '$scope', 'RestServiceProvider', 'EventBus','$timeout','SharedService','UtilService','$log', 'PartialsLoaderService'];