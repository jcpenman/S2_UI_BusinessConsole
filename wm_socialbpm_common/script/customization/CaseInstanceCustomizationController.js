
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var CaseInstanceCustomizationController = BaseController.extend({
	
	restClient : null,
	eventBus:null,

	/**
	 * Initialize Case Customization  Controller
	 * 
	 * @param $scope: current controller scope
	 * @param RestServiceProvider: provider for all REST based invocations
	 * @param EventBus: GlobalEventBus
	 */
	init : function(scope, RestServiceProvider,EventBus,CustomizationService,$log,permissionService, SharedService,PartialsLoaderService,UtilService) {
		scope.uuid = UtilService.generateUUID();
		this._super(scope,EventBus,RestServiceProvider);
		scope.restClient = RestServiceProvider;
		scope.eventBus=EventBus;
		scope.$log = $log;
   	    scope.instance = "CaseInstanceCustomizationController";
   	    scope.sharedService = SharedService;
		scope.logger = scope.$log.getInstance(scope.instance, scope.sharedService.getLogLevel());
		scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
		scope.customizationService = CustomizationService;
		scope.permissionService = permissionService;
		scope.partialsLoaderService = PartialsLoaderService;
		scope.utilService = UtilService;
		
		scope.getPreferences();
		scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
	},
	
	/**
     *@Override
     */ 
	defineListeners:function(){
		this._super();
		this.eventBus.addEventListener(EventConstants.CASE_INSTANCE_CUSTOMIZATION_SETTINGS_UPDATED,this._handleEvents.bind(this));
		this.eventBus.addEventListener(EventConstants.LOADED_GADGET_PREFERENCES+"_"+this.$scope.uuid,this._handleEvents.bind(this));
	},
	
	defineScope : function() {
		this.$scope.instance = "CaseInstanceCustomizationController";
		this.$scope.pageSize=10;
		var _this = this;
		
		/**
		 * Get all case types
		 */
		this.$scope.getCaseTypes = function(){
			var pathparam = CANDYBARTYPE_CONSTANTS.CASETYPE;
			_this.$scope.restClient.invoke(REST_URLS.CANDYBARS_GET, function(response) {
				if(response){
					if(response.caseTypeCandybars != undefined){
						var allCaseNames = new Array();
						var caseTypeCandybars = response.caseTypeCandybars;
						for(var i=0;i<caseTypeCandybars.length;i++){
							var caseType = {
									'caseTypeId':caseTypeCandybars[i].candybarType.caseTypeID,
									'name':caseTypeCandybars[i].candybarType.caseTypeName + "(" + caseTypeCandybars[i].candybarType.caseAppName +")"
							};
							allCaseNames.push(caseType);
						}
						_this.$scope.allCaseNames = allCaseNames;
					}
				}else{
					_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.TASKNAME_FETCH_ERROR_MESSAGE,"source":_this.$scope.instance});
				}
			},function(response){
				_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message": MessageConstants.RESTCALL_ERROR + REST_URLS.CANDYBARS_GET.url,"source":_this.$scope.instance});
			},"","","",pathparam);
		};
		
		/**
		 * Check if column is selected
		 * @param column
		 * @param caseTypeID
		 */
		this.$scope.isColumnSelected = function(column,caseTypeID){
			var isSelected = false;
			for(var key in _this.$scope.myCaseColumns){
				if(_this.$scope.myCaseColumns.hasOwnProperty(key)){
					if(_this.$scope.myCaseColumns[key]['caseTypeID'] && _this.$scope.myCaseColumns[key]['caseTypeID'] == caseTypeID){
						if(column == _this.$scope.myCaseColumns[key].col1 || column == _this.$scope.myCaseColumns[key].col2 || column == _this.$scope.myCaseColumns[key].col3){
							isSelected = true;
							break;
						}
						break;
					}
				}
			}
			return isSelected;
		};
		
		/**
		 * Check if case type is selected
		 * @param caseTypeID
		 */
		this.$scope.isCaseTypeSelected = function(caseTypeID){
			var isSelected = false;
			for(var key in _this.$scope.myCaseColumns){
				if(_this.$scope.myCaseColumns.hasOwnProperty(key)){
					if(_this.$scope.myCaseColumns[key]['caseTypeID'] && _this.$scope.myCaseColumns[key]['caseTypeID'] == caseTypeID){
						isSelected = true;
						break;
					}
				}
			}
			return isSelected;
		};
		
		/**
		 * Get all columns of a caseType
		 * @param caseTypeID
		 */
		this.$scope.getColumns = function(caseTypeID){
			if(!caseTypeID){
				return;
			}
			if(_this.$scope.caseColumns && _this.$scope.caseColumns[caseTypeID]){
				//return if data already present
				return;
			}
			_this.$scope.restClient.invoke(REST_URLS.CASE_COLUMNS_GET,function(response){
				if(response && response.caseColumns){
					if(!_this.$scope.caseColumns){
						_this.$scope.caseColumns = new Object();
					}
					_this.$scope.caseColumns[caseTypeID] = response.caseColumns; 
				}
			},function(response){
				_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.CASE_COLUMNS_GET.url,"source":_this.$scope.instance});
			},"","",_this.$scope,caseTypeID);
			return '';
		};
		
		/**
		 * Add case column settings 
		 * @param caseTypeID
		 * @param index
		 */
		this.$scope.addCaseColumns = function(caseTypeID,index){
			if(_this.$scope.colindex && _this.$scope.colindex[index]){
				if(caseTypeID != _this.$scope.colindex[index]){
					//if object has changed
					_this.$scope.qlProcessCaseColumns[_this.$scope.colindex[index]] = {
							col1:'case_number',
							col2:'subject',
							col3:'status'	
					};
				}
				return;
			} else {
				if(_this.$scope.colindex){
					_this.$scope.colindex[index] = caseTypeID;
				} else {
					_this.$scope.colindex = new Object();
					_this.$scope.colindex[index] = caseTypeID;
				}
			}
			//add case data
			_this.$scope.qlProcessCaseColumns[caseTypeID] = {
					col1:'case_number',
					col2:'subject',
					col3:'status'
			};
		};
		
		/**
		 * Remove a case column from settings
		 * @param index
		 */
		this.$scope.removeCaseColumn = function(caseTypeID){
			if(_this.$scope.qlProcessCaseColumns[caseTypeID]){
				delete _this.$scope.qlProcessCaseColumns[caseTypeID];
			}
		};
		
		/**
		 * Update case column settings
		 * @param caseTypeID
		 * @param column
		 * @param pos - position of column
		 */
		this.$scope.updateCaseColumn = function(caseTypeID,column,pos){
			switch(pos){
			case 1:
				_this.$scope.qlProcessCaseColumns[caseTypeID].col1 = column;
				break;
			case 2:
				_this.$scope.qlProcessCaseColumns[caseTypeID].col2 = column;
				break;
			case 3:
				_this.$scope.qlProcessCaseColumns[caseTypeID].col3 = column;
				break;
			}
		};
		
		/**
		 * Add row to settings
		 */
		this.$scope.addRow = function(){
			//add row only when total rows are less or equal than configurable case type names
			if(_this.$scope.myCaseColumns.length < _this.$scope.allCaseNames.length){
				_this.$scope.myCaseColumns.push('');
			}
		};
		
		/**
		 * Delete row from settings
		 * @param index
		 */
		this.$scope.deleteRow = function(caseTypeID,index){
			if(index != 0){
				_this.$scope.myCaseColumns.splice(index,1);
				_this.$scope.removeCaseColumn(caseTypeID);
			}			
		};
		
		/**
		 * Get gadget preferences
		 */
		this.$scope.getPreferences = function(){
			var prefList = new Array();
			prefList.push({"preferenceName":PREFERENCE_CONSTANTS.QUICK_LINKS_CASE_INSTANCE_CUSTOMIZATION,"preferenceType":PREFERENCE_CONSTANTS.SBP_COMMON_PREFERENCES});
			_this.$scope.sharedService.loadGadgetUserPreferences(prefList,_this.$scope.uuid);
		};
		
		/**
		 * Save gadget preferences
		 */
		this.$scope.savePreferences = function() {
			var scope = _this.$scope;
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","savePreferences"));
			
			if (!scope.qlProcessCaseColumns){
				scope.qlProcessCaseColumns = new Object();
				scope.qlProcessCaseColumns["selectedColumns"] = {
						"col1":"enabled",
						"col2":"enabled",
						"col3":"enabled"
				}
			}

			var preferenceToSave = JSON.stringify(scope.qlProcessCaseColumns);
			var message = _this.$scope.sharedService.i18n['SBPCORI1164'];
			var events = new Array();
			events.push({'name':EventConstants.CASE_INSTANCE_CUSTOMIZATION_SETTINGS_UPDATED});
			scope.sharedService.updateUserPreference(PREFERENCE_CONSTANTS.QUICK_LINKS_CASE_INSTANCE_CUSTOMIZATION, preferenceToSave, PREFERENCE_CONSTANTS.SBP_COMMON_PREFERENCES,true,message,events);
			scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","savePreferences"));
		};
		
	},
	
	_handleEvents:function(eventType,payload,context){
		switch(eventType){
		case EventConstants.LOADED_GADGET_PREFERENCES+"_"+this.$scope.uuid:
			this.$scope.qlProcessCaseColumns = JSON.parse(this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.QUICK_LINKS_CASE_INSTANCE_CUSTOMIZATION));
			var configuredColumnsCount = 0;
			this.$scope.myCaseColumns = new Array();
			for(var key in this.$scope.qlProcessCaseColumns){
				if(key!='selectedColumns' && this.$scope.qlProcessCaseColumns.hasOwnProperty(key)){
					var casedata = new Object();
					casedata.caseTypeID = key;
					casedata.col1 = this.$scope.qlProcessCaseColumns[key].col1;
					casedata.col2 = this.$scope.qlProcessCaseColumns[key].col2;
					casedata.col3 = this.$scope.qlProcessCaseColumns[key].col3;
					this.$scope.myCaseColumns.push(casedata);
					configuredColumnsCount++;
				}
			}
			if(configuredColumnsCount == 0){
				this.$scope.myCaseColumns.push('');
			}
			break;
		case EventConstants.CASE_INSTANCE_CUSTOMIZATION_SETTINGS_UPDATED:
			this.$scope.partialsLoaderService.closeCaseInstanceCustomizationModal();
			break;
		}
	},
	destroy : function(event) {
		this.eventBus.removeEventListener(EventConstants.CASE_INSTANCE_CUSTOMIZATION_SETTINGS_UPDATED,this._handleEvents.bind(this));
		this.eventBus.removeEventListener(EventConstants.LOADED_GADGET_PREFERENCES+"_"+this.$scope.uuid,this._handleEvents.bind(this));
		this.$scope.$on('$destroy', this.destroy.bind(this));
	},
	

	
	
});
CaseInstanceCustomizationController.$inject = [ '$scope', 'RestServiceProvider','EventBus','CustomizationService','$log','PermissionService','SharedService','PartialsLoaderService','UtilService'];