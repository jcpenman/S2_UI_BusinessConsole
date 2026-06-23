// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

/**
 * @author BHTI
 */

var SharedService = Classes.extend({
	
	/**
	 * Variable Section 
	 */
	
	userPreferences : new Object(),
	
	userPreferencesClone : new Object(),
	
	customUserPreferences: new Object(),
	
	workStreamHiddenTypes : new Object(),
	
	currentTimeMills : new Date(),
	
	profilePicMap : new Array(),
	
	tlmNotSelectedColumns : new Object(),
	
	tlmSelectedColumns : new Object(),
	
	tlmSelectedBusinessDataColumns : new Object(),
	
	tlmNotSelectedBusinessDataColumns : new Object(),
	
	tlmSelectedColumnsGlobal : new Object(),
	
	tlmNotSelectedColumnsGlobal : new Object(),
	
	tlmSelectedBusinessDataColumnsGlobal : new Object(),
	
	tlmNotSelectedBusinessDataColumnsGlobal : new Object(),
	
	tlmBusinessDataFields : new Object(),
	
	tlmIndexedFields : new Object(),
	
	plmNotSelectedColumns : new Array(),
	
	listManagementMaxColumns : new String(),

	acceptMultipleTimesTaskTypes : [],
 		
	dashboardContainer : new Object(),
	
	currentUser : new Object(),
	
	userRoles : new Array(),
	
	userGroups : new Array(),
	
	currentUserDisplayName : new Object(),
	
	i18n : new Object(),
	
	i18nLoaded : false,
	
	customLandingPageOptions : new Array(),
	
	useUserDisplayName : true,
	
	bcAppsOnly: false,
	
	viewInboxTab : true,
	
	//container for installed products list
	installedProductsList: new Array(),
	
	currentPage : "",
	
	currentUserDateTimeFormat : "",
	
	previousPage: "",
	
	customLogo: false,
	
	customLogoImage: new Object(),
	
	ilmConfigs : new Object(),
	
	globalSettings: new Object(),
	
	inboxSortingCache : new Object(),
	
	/**
	 * Methods Section
	 */
	
	/**
	 * Initialize local preferences variables for faster access  
	 */  
	
	getGlobalSettings: function(key){
		return this.globalSettings[key];
	},
	
	setGlobalSettings: function(key, value){
		this.globalSettings[key] = value;
	},
	
	registerGadgetInit: function(gadgetID, callback, callbackParams){
		this.setGlobalSettings(gadgetID + BC_CONSTANTS.GADGET_INIT.NAME ,{
			callback		: callback,
			callbackParams	: callbackParams
		});
	},
	
	unRegisterGadgetInit: function(gadgetID){
		if(this.globalSettings[gadgetID + BC_CONSTANTS.GADGET_INIT.NAME] != null){
			delete this.globalSettings[gadgetID + BC_CONSTANTS.GADGET_INIT.NAME];
		}
	},
	
	addIlmConfig : function(uuid, config){
		this.ilmConfigs[uuid] = config;
	},
	
	getIlmConfig : function(uuid){
		return this.ilmConfigs[uuid];
	},
	
	initLocalPreferenceObject : function(){ // To-Do Re-factor this method to initialize only necessary fields
		
		this.logger = this.$log.getInstance("SharedService", this.getLogLevel());
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initLocalPreferenceObject()"));
		// Initialize List Management Max.Columns
		this.listManagementMaxColumns = JSON.parse(this.getUserPreferenceByName(PREFERENCE_CONSTANTS.LIST_MANAGEMENT_MAX_COLUMNS));
		//Initialize Inbox list to disable multiple acceptance
		if(this.getUserPreferenceByName("acceptMultipleTimes") !== null){  
			this.acceptMultipleTimesTaskTypes = this.getUserPreferenceByName("acceptMultipleTimes");
			this.acceptMultipleTimesTaskTypes = this.acceptMultipleTimesTaskTypes.split(',');
			//if(!Array.isArray(this.acceptMultipleTimesTaskTypes)){
			//	this.acceptMultipleTimesTaskTypes = [this.acceptMultipleTimesTaskTypes];
			//}
		}else {
			this.acceptMultipleTimesTaskTypes = []; 
		}
		//Initialize Process List management not selected columns.
		this.populatePLMNotSelectedColumn();
		
		// Initialize Selected Columns for TLM
		var tlmSelectedColumns = this.getUserPreferenceByName(PREFERENCE_CONSTANTS.TLM_SELECTED_COLUMNS);
		var	tlmSelectedColumnsGlobal = this.getUserPreferenceByName(PREFERENCE_CONSTANTS.TLM_SELECTED_COLUMNS_GLOBAL);
		
		if(!this.utilService.isNull(tlmSelectedColumnsGlobal)){
			var obj1 = JSON.parse(tlmSelectedColumnsGlobal);
			var result = {};
			for(var key in obj1) result[key]=obj1[key];
			this.setTLMSelectedColumns(result);
		}
		
		if(!this.utilService.isNull(tlmSelectedColumns) ){
			var obj1 = JSON.parse(tlmSelectedColumns);
			var result = {};
			for(var key in obj1) result[key]=obj1[key];
			
			this.setTLMSelectedColumns(result);
		}
		
		
		var tlmSelectedBusinessDataColumns = this.getUserPreferenceByName(PREFERENCE_CONSTANTS.TLM_SELECTED_BUSINESS_DATA_COLUMNS);
		var tlmSelectedBusinessDataColumnsGlobal = this.getUserPreferenceByName(PREFERENCE_CONSTANTS.TLM_SELECTED_BUSINESS_DATA_COLUMNS_GLOBAL);

		if(!this.utilService.isNull(tlmSelectedBusinessDataColumnsGlobal)){
			var obj1 = JSON.parse(tlmSelectedBusinessDataColumnsGlobal);
			var result = {};
			for(var key in obj1) result[key]=obj1[key];
			this.setTLMSelectedBusinessDataColumns(result);
		}
		
		if(!this.utilService.isNull(tlmSelectedBusinessDataColumns)){
			var obj1 = JSON.parse(tlmSelectedBusinessDataColumns);
			var result = {};
			for(var key in obj1) result[key]=obj1[key];
			
			this.setTLMSelectedBusinessDataColumns(result);
		}
		
		
		//Initialize current user date-time format
		this.currentUserDateTimeFormat = this.getUserPreferenceByName('currentUserDateFormat') + ' ' 
			+ this.getUserPreferenceByName('currentUserTimeFormat');
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initLocalPreferenceObject()"));
		
	},
	
	updateListManagementMaxColumns : function(lmType){
		var tempListManagementMaxColumns = JSON.parse(this.getUserPreferenceByName(PREFERENCE_CONSTANTS.LIST_MANAGEMENT_MAX_COLUMNS));
		switch(lmType){
			case "tlm" : tempListManagementMaxColumns.maxTaskColumns = this.listManagementMaxColumns.maxTaskColumns; break;
			case "plm" : tempListManagementMaxColumns.maxProcessColumns = this.listManagementMaxColumns.maxProcessColumns; break;
			case "clm" : tempListManagementMaxColumns.maxCaseColumns = this.listManagementMaxColumns.maxCaseColumns; break;
		}
		this.userPreferences[PREFERENCE_CONSTANTS.LIST_MANAGEMENT_MAX_COLUMNS] = JSON.stringify(tempListManagementMaxColumns);
	},
	
	initOrSetLocalPreferenceByName : function(localPreferenceName,preferenceValue,isParse){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initOrSetLocalPreferenceByName()"));
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "localPreferenceName").replace("{1}",JSON.stringify(localPreferenceName)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "preferenceValue").replace("{1}",JSON.stringify(preferenceValue)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isParse").replace("{1}",JSON.stringify(isParse)));
		
		if(this.utilService.isDefined(this[localPreferenceName])){
			if(isParse){
				this[localPreferenceName] = JSON.parse(preferenceValue);
			}else{
				this[localPreferenceName] = preferenceValue;
			}
		} 
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initOrSetLocalPreferenceByName()"));
	},
	
	/**
	 * Checks if a product is installed
	 * @param productCode
	 * @return - true/false
	 */
	checkProductInstalled: function(page){
		if(this.installedProductsList && this.installedProductsList.length>0){
			for(var product in this.installedProductsList){
				if(this.installedProductsList.hasOwnProperty(product)){
					var installedPageCode = this.installedProductsList[product]["code"] + "_" + this.installedProductsList[product]["name"]; 
					if(installedPageCode == BC_TAB_CODES[page]){
						return true;
					}
				}
			}
			return false;
		} 
		//returning null to show info is not available
		return null;
	},
	
	/**
	 * Gets the list of installed products
	 */
	getInstalledProductsList : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getInstalledProductsList()"));
		var _this = this;
		this.restClient.invoke(REST_URLS.PRODUCTS_INSTALLED_GET, function(response,status, headers, config,scope) {
			_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.PRODUCTS_INSTALLED_GET.url).replace("{1}", JSON.stringify(response)));
			if(response && response.productList && response.productList.length>0){
				_this.installedProductsList = response.productList;
			}
		}, function(response,status, headers, config,scope) {
			if(response){
				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + response});
			}
		},"","","","");
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getInstalledProductsList()"));
	},
	
	/**
	 * Get products page url
	 * @param productCode
	 */
	getProductPageURL : function(page){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getProductPageURL()"));
		var isProductInstalled = this.checkProductInstalled(page);
		if(isProductInstalled){
			return PRODUCT_CODE_URLS[BC_TAB_CODES[page]]; 
		} else if(this.utilService.isNull(isProductInstalled)){
			//not returning anything to make one-way data binding to work properly
			return;
		} else {
			var productPageURL = "";
			switch(page){
			case "PROCESSES":
				productPageURL = PRODUCT_CODE_URLS["ERROR_"+page];
				break;
			default:
				productPageURL = PRODUCT_CODE_URLS.ERROR;
			}
			return productPageURL;
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getProductPageURL()"));
	},
	
	/**
	 * Get error message for product
	 * @param productCode
	 */
	getProductPageError : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getProductPageError()"));
		switch(this.getCurrentPage()){
		case 'PROCESSES':
			return MessageConstants.PROCESS_TAB_NOT_AVAILABLE;
		case 'ANALYTICS':
			return MessageConstants.PROCESS_DASHBOARD_NOT_AVAILABLE;
		default:
			return MessageConstants.PAGE_NOT_AVAILABLE;
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getProductPageError()"));
	},
	
	/**
	 * Get current page product code
	 * @return product code
	 */
	getCurrentPage : function(){
		return this.currentPage;
	},
	
	/**
	 * setter for page product code
	 */
	setCurrentPage : function(page){
		this.currentPage = page;
	},
	
	resolveSelectedDefaultTaskTypeColumns : function(selectedColumns,taskTypeId){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","resolveSelectedDefaultTaskTypeColumns()"));
		
		var taskTypeDefaultId = this.getUserPreferenceByName(PREFERENCE_CONSTANTS.TASKTYPE_DEFAULT_ID);
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeDefaultId").replace("{1}",JSON.stringify(taskTypeDefaultId)));
		if(selectedColumns [0] != TASK_ID_DISPLAY_CONSTANT[taskTypeDefaultId]){
			var index  = selectedColumns.indexOf(TASK_ID_DISPLAY_CONSTANT[taskTypeDefaultId]); // check whether the column is already in the list. 
			if( index > -1){ 
				selectedColumns.splice(index,1); // remove the element from the list
			}
			selectedColumns [0] =  TASK_ID_DISPLAY_CONSTANT[taskTypeDefaultId];
			this.setTLMSelectedColumnsPerTaskType(selectedColumns,taskTypeId);
		}
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","resolveSelectedDefaultTaskTypeColumns()"));
		return selectedColumns;
	},
	
	resolveMaxColumnsForTaskType : function(taskTypeId){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","resolveMaxColumnsForTaskType()"));
		
		
		var tlmMaxColumns = this.getListManagementMaxColumns(PREFERENCE_CONSTANTS.TASK_LIST_MANAGEMENT_MAX_COLUMNS);
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmMaxColumns").replace("{1}",JSON.stringify(tlmMaxColumns)));
		
		var selectedTaskInfoColumns = this.getTLMSelectedColumnsPerTaskType(taskTypeId);
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "selectedTaskInfoColumns").replace("{1}",JSON.stringify(selectedTaskInfoColumns)));
		
		var selectedBusinessDataColumns = this.getTLMSelectedBusinessDataColumnsPerTaskType(taskTypeId);
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "selectedBusinessDataColumns").replace("{1}",JSON.stringify(selectedBusinessDataColumns)));
		
		var selectedTLMGridColumnsCount = (this.utilService.getType(selectedTaskInfoColumns) == this.utilService.DATATYPE_CONSTANTS.ARRAY ? selectedTaskInfoColumns.length : 0) +
										  (this.utilService.getType(selectedBusinessDataColumns) == this.utilService.DATATYPE_CONSTANTS.ARRAY ? selectedBusinessDataColumns.length : 0);
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "selectedTLMGridColumnsCount").replace("{1}",JSON.stringify(selectedTLMGridColumnsCount)));
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmMaxColumns").replace("{1}",JSON.stringify(tlmMaxColumns)));
		if(tlmMaxColumns >= 1 && selectedTLMGridColumnsCount > tlmMaxColumns){
			
			var taskInfoNotSelectedColumns  =  this.getTLMNotSelectedColumnsPerTaskType(taskTypeId);
			var businessDataNotSelectedColumns = this.getTLMNotSelectedBusinessDataColumnsPerTaskType(taskTypeId);
			if(this.utilService.getType(taskInfoNotSelectedColumns) != this.utilService.DATATYPE_CONSTANTS.ARRAY){
				taskInfoNotSelectedColumns = [];
			}
			if(this.utilService.getType(businessDataNotSelectedColumns) != this.utilService.DATATYPE_CONSTANTS.ARRAY){
				businessDataNotSelectedColumns = [];
			}
			
			for(var i=0;i<selectedTLMGridColumnsCount-tlmMaxColumns;i++){
				if(this.utilService.getType(selectedBusinessDataColumns) == this.utilService.DATATYPE_CONSTANTS.ARRAY && selectedBusinessDataColumns.length >0){
					businessDataNotSelectedColumns.push(selectedBusinessDataColumns.pop());
				}else if(this.utilService.getType(selectedTaskInfoColumns) == this.utilService.DATATYPE_CONSTANTS.ARRAY && selectedTaskInfoColumns.length > 0){
					taskInfoNotSelectedColumns.push(selectedTaskInfoColumns.pop());
				}
			}
			this.getTLMSelectedColumnsPerTaskType(selectedTaskInfoColumns,taskTypeId);
			this.getTLMSelectedBusinessDataColumnsPerTaskType(selectedBusinessDataColumns,taskTypeId)
			this.setTLMNotSelectedColumnsPerTaskType(taskInfoNotSelectedColumns,taskTypeId);
			this.setTLMNotSelectedBusinessDataColumnsPerTaskType(businessDataNotSelectedColumns,taskTypeId);
			
			var preferenceObjectList = [];
			preferenceObjectList.push({"preferenceName":"tlmSelectedColumns","preferenceValue":JSON.stringify(this.utilService.isNull(this.getTLMSelectedColumns()) ? null : this.getTLMSelectedColumns()),"preferenceType":"taskSbpUserPreferences"});
			preferenceObjectList.push({"preferenceName":"tlmBusinessDataColumns","preferenceValue":JSON.stringify(this.utilService.isNull(this.getTLMSelectedBusinessDataColumns()) ? null : this.getTLMSelectedBusinessDataColumns()),"preferenceType":"sbpmPreferences"});
			this.updateMultipleUserPreference(preferenceObjectList); // update the user preference without any notification. 
																	 // If any notification required for alerting the user, then
																	 // this.updateMultipleUserPreference(preferenceObjectList,true,"<Your message to alert the user>",eventObjectList(optional));
			
		}else if(tlmMaxColumns < 1){
			this.eventBus.fireEvent(NotificationConstants.ERROR,"Column Configuration for task list management must be greater than or equal to 1.");
		}
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","resolveMaxColumnsForTaskType()"));
	},
	
	
	populatePLMNotSelectedColumn : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","populatePLMNotSelectedColumn()"));
		
		var plmSelectedColumns = this.getUserPreferenceByName(PREFERENCE_CONSTANTS.PROCESS_LIST_MANAGEMENT_DEFAULT_COLUMNS);
		var originalPlmList = this.getPLMDefaultColumns();
		var pendingPlmList = new Array();

		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "plmSelectedColumns").replace("{1}",JSON.stringify(plmSelectedColumns)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "originalPlmList").replace("{1}",JSON.stringify(originalPlmList)));
		for(var key in originalPlmList){
			if(originalPlmList.hasOwnProperty(key)){
				if(jQuery.inArray(originalPlmList[key], plmSelectedColumns) ==-1){
					pendingPlmList.push(originalPlmList[key]);
				}
			}
		}
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pendingPlmList").replace("{1}",JSON.stringify(pendingPlmList)));
		this.setPLMNotSelectedColumns(pendingPlmList);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","populatePLMNotSelectedColumn()"));
	},
	
	populateTLMNotSelectedColumnForTaskType : function(taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","populateTLMNotSelectedColumnForTaskType()"));
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		
		var selectedColumns = this.getTLMSelectedColumnsPerTaskType(taskTypeId);
		var selectedBusinessDataColumns = this.getTLMSelectedBusinessDataColumnsPerTaskType(taskTypeId);
		var pendingList = new Array();
		var pendingBusinesssDataList = new Array();
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "selectedColumns").replace("{1}",JSON.stringify(selectedColumns)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "selectedBusinessDataColumns").replace("{1}",JSON.stringify(selectedBusinessDataColumns)));
		
		// this happens for the first time
		if(this.utilService.isUnDefined(selectedColumns)){
			selectedColumns = this.getTLMDefaultColumns();
			this.setTLMSelectedColumnsPerTaskType(selectedColumns,taskTypeId);
		}
		
		selectedColumns = this.resolveSelectedDefaultTaskTypeColumns(selectedColumns,taskTypeId);
		
		// this happens for the first time and none of the business data fields are selected to display.
		if(this.utilService.isNull(selectedBusinessDataColumns)){
			selectedBusinessDataColumns = [];
		}
		
		//populate business data fields 
		var businessDataColumnList = this.getTLMBusinessDataFieldsPerTaskType(taskTypeId);
		if(this.utilService.isUnDefined(businessDataColumnList) || this.utilService.isNull(businessDataColumnList)){
			businessDataColumnList = [];
		}
		for(var key in businessDataColumnList){
			if(businessDataColumnList.hasOwnProperty(key)){
				if(jQuery.inArray( businessDataColumnList[key],selectedBusinessDataColumns)==-1){
					pendingBusinesssDataList.push(businessDataColumnList[key]);
				}
			}
		}
		
		//populate task info fields
		var taskInfoColumnList = this.getTLMColumnList();
		for(var key in taskInfoColumnList){
			if(taskInfoColumnList.hasOwnProperty(key)){
				if(jQuery.inArray( taskInfoColumnList[key],selectedColumns)==-1){
					pendingList.push(taskInfoColumnList[key]);
				}
			}
		}
		
		// update not selected columns per tasktype
		this.setTLMNotSelectedColumnsPerTaskType(pendingList,taskTypeId);
		this.setTLMNotSelectedBusinessDataColumnsPerTaskType(pendingBusinesssDataList,taskTypeId);
		
		// resolve the selected columns list if selectedColumnList > maxTaskColumns in user preference
		this.resolveMaxColumnsForTaskType(taskTypeId);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","populateTLMNotSelectedColumnForTaskType()"));
	},
	
	populateTLMBusinessDataColumnsPerTaskType : function(tlmBusinessDataColumnObjectList,taskTypeId){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","populateTLMBusinessDataColumnsPerTaskType()"));
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmBusinessDataColumnObjectList").replace("{1}",JSON.stringify(tlmBusinessDataColumnObjectList)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		
		var tlmBusinessDataColumnObjectArray = [];
		if(!this.utilService.isNull(tlmBusinessDataColumnObjectList)){
			if(this.utilService.getType(tlmBusinessDataColumnObjectList) == this.utilService.DATATYPE_CONSTANTS.OBJECT){
				tlmBusinessDataColumnObjectArray.push(tlmBusinessDataColumnObjectList);
			}else if(this.utilService.getType(tlmBusinessDataColumnObjectList) == this.utilService.DATATYPE_CONSTANTS.ARRAY){
				tlmBusinessDataColumnObjectArray = tlmBusinessDataColumnObjectList;
			}else{ // If business data column is other than Object or Array type
				this.setTLMSelectedBusinessDataColumnsPerTaskType(null,taskTypeId);
				this.eventBus.fireEvent(NotificationConstants.ERROR,MessageConstants.INVALID_BUSINESS_DATA_FIELD_ERROR_MESSAGE);
				return;
			}
			
			var businesssDataTempArray = [];
			var indexedFieldsTempArray = [];
			
			for(var i=0;i<tlmBusinessDataColumnObjectArray.length;i++){
				businesssDataTempArray.push(tlmBusinessDataColumnObjectArray[i].displayFieldName);
				if(tlmBusinessDataColumnObjectArray[i].indexed == "true"){
					indexedFieldsTempArray.push(tlmBusinessDataColumnObjectArray[i]);
				}
			}
			this.setTLMBusinessDataFieldsPerTaskType(businesssDataTempArray,taskTypeId);
			this.setTLMIndexedFieldsPerTaskType(indexedFieldsTempArray,taskTypeId);
			
		}else{
			this.setTLMSelectedBusinessDataColumnsPerTaskType(null,taskTypeId);
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","populateTLMBusinessDataColumnsPerTaskType()"));
	},
	
	saveTLMColumnSelections : function(taskTypeId,columnList,businessDataColumnList,eventList){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","saveTLMColumnSelections()"));
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "columnList").replace("{1}",JSON.stringify(columnList)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "businessDataColumnList").replace("{1}",JSON.stringify(businessDataColumnList)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "eventList").replace("{1}",JSON.stringify(eventList)));
		
		if(this.utilService.isNull(columnList) || this.utilService.getType(columnList) != this.utilService.DATATYPE_CONSTANTS.ARRAY || columnList.length < 1){
			columnList = null;
		}
		
		this.updateInboxSortingCache(taskTypeId, columnList, businessDataColumnList);
		
		this.setTLMSelectedColumnsPerTaskType(columnList,taskTypeId);
		this.setTLMSelectedBusinessDataColumnsPerTaskType(businessDataColumnList,taskTypeId);
		this.populateTLMNotSelectedColumnForTaskType(taskTypeId);
		
		var preferenceObjectList = [];
		var selectedTaskInfoColumns = this.getTLMSelectedColumns();
		var selectedBusinessDataColumns = this.getTLMSelectedBusinessDataColumns();
		
		if(this.currentUser == "administrator"){
			this.setTLMSelectedColumnsGlobalPerTaskType(columnList,taskTypeId);
			this.setTLMSelectedBusinessDataColumnsGlobalPerTaskType(businessDataColumnList,taskTypeId);
			
			var selectedTaskInfoColumnsGlobal = this.getTLMSelectedColumnsGlobal();
			var selectedBusinessDataColumnsGlobal = this.getTLMSelectedBusinessDataColumnsGlobal();
			preferenceObjectList.push({"preferenceName":"tlmSelectedColumnsGlobal","preferenceValue":JSON.stringify(this.utilService.isNull(selectedTaskInfoColumnsGlobal) ? null : selectedTaskInfoColumnsGlobal),"preferenceType":"taskSbpUserPreferences"});
			preferenceObjectList.push({"preferenceName":"tlmBusinessDataColumnsGlobal","preferenceValue":JSON.stringify(this.utilService.isNull(selectedBusinessDataColumnsGlobal) ? null : selectedBusinessDataColumnsGlobal),"preferenceType":"sbpmPreferences"});
		}
		
		preferenceObjectList.push({"preferenceName":"tlmSelectedColumns","preferenceValue":JSON.stringify(this.utilService.isNull(selectedTaskInfoColumns) ? null : selectedTaskInfoColumns),"preferenceType":"taskSbpUserPreferences"});
		preferenceObjectList.push({"preferenceName":"tlmBusinessDataColumns","preferenceValue":JSON.stringify(this.utilService.isNull(selectedBusinessDataColumns) ? null : selectedBusinessDataColumns),"preferenceType":"sbpmPreferences"});
		this.updateMultipleUserPreference(preferenceObjectList,true,this.i18n.SBPCORI1020,eventList);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","saveTLMColumnSelections()"));
	},
	
	savePLMColumnSelections : function (columnList,eventList){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","savePLMColumnSelections()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "columnList").replace("{1}",JSON.stringify(columnList)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "eventList").replace("{1}",JSON.stringify(eventList)));
		
		var plmSelectedColumnsPreference = {"preferenceName":PREFERENCE_CONSTANTS.PROCESS_LIST_MANAGEMENT_DEFAULT_COLUMNS,"preferenceValue": columnList};
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "plmSelectedColumnsPreference").replace("{1}",JSON.stringify(plmSelectedColumnsPreference)));
		var preferenceObjectList = [plmSelectedColumnsPreference];
		this.updateUserPreferenceCache(preferenceObjectList);
		this.populatePLMNotSelectedColumn();
		this.updateMultipleUserPreference(preferenceObjectList,true,this.i18n.SBPCORI1020,eventList);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","savePLMColumnSelections()"));
	},
	
	getBusinessDataColumns : function(taskTypeId,eventObjectList,uuid){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getBusinessDataColumns()"));
		

		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "eventObjectList").replace("{1}",JSON.stringify(eventObjectList)));
		var _this = this;
		var _taskTypeId = taskTypeId;
		var _uuid = uuid;
		var _eventObjectList = eventObjectList;
		
		if(taskTypeId != "defaultInbox"){
		
			this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_INDEX_FIELDS_GET.url));
			this.restClient.invoke(REST_URLS.TASK_INDEX_FIELDS_GET, function(response,status, headers, config,scope) {

				_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_INDEX_FIELDS_GET.url).replace("{1}", JSON.stringify(response)));
				if(response ==null){
					_this.setTLMBusinessDataFieldsPerTaskType(null,_taskTypeId);
				}else if(response && response.taskBusinessDataField){
					//_this.setTLMBusinessDataFieldsPerTaskType(response.taskBusinessDataField,_taskTypeId);
					_this.populateTLMBusinessDataColumnsPerTaskType(response.taskBusinessDataField,_taskTypeId);
				}
				
				_this.populateTLMNotSelectedColumnForTaskType(_taskTypeId);
				
				if(_this.utilService.isDefined(_eventObjectList) && _this.utilService.getType(_eventObjectList) == _this.utilService.DATATYPE_CONSTANTS.ARRAY){
					for(var i=0;i<_eventObjectList.length;i++){
						_this.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", _eventObjectList[i].name).replace("{1}",JSON.stringify(_eventObjectList[i].payload)));
						_this.eventBus.fireEvent(_eventObjectList[i].name,_eventObjectList[i].payload,_eventObjectList[i].context);
					}
				}
			}, function(response,status, headers, config,scope) {
				// Even though failed to load Business data fields. Let it load with basic TaskInfo Data.
				if(response)
					{
					_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + response});
					}
				_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_INDEX_FIELDS_GET.url).replace("{1}", JSON.stringify(response)));
				_this.setTLMBusinessDataFieldsPerTaskType([],_taskTypeId);
				_this.populateTLMNotSelectedColumnForTaskType(_taskTypeId);
				if(_this.utilService.isDefined(_eventObjectList) && _this.utilService.getType(_eventObjectList) == _this.utilService.DATATYPE_CONSTANTS.ARRAY){
					for(var i=0;i<_eventObjectList.length;i++){
						_this.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", _eventObjectList[i].name).replace("{1}",JSON.stringify(_eventObjectList[i].payload)));
						_this.eventBus.fireEvent(_eventObjectList[i].name,_eventObjectList[i].payload,_eventObjectList[i].context);
					}
				}
				
			},"","","",taskTypeId);
			
		} else{
			_this.setTLMBusinessDataFieldsPerTaskType([],_taskTypeId);
			_this.populateTLMNotSelectedColumnForTaskType(_taskTypeId);
			if(_this.utilService.isDefined(_eventObjectList) && _this.utilService.getType(_eventObjectList) == _this.utilService.DATATYPE_CONSTANTS.ARRAY){
				for(var i=0;i<_eventObjectList.length;i++){
					_this.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", _eventObjectList[i].name).replace("{1}",JSON.stringify(_eventObjectList[i].payload)));
					_this.eventBus.fireEvent(_eventObjectList[i].name,_eventObjectList[i].payload,_eventObjectList[i].context);
				}
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getBusinessDataColumns()"));
	},
	
	/**
	 * Reset the user preferences
	 */
	resetPreferences : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","resetPreferences()"));
		this.userPreferences = angular.copy(this.userPreferencesClone);
		this.rootScope.userPreferences = this.userPreferences; // To support gadget framework.
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","resetPreferences()"));
	},
	
	/**
	 * Initialize the User preferences for the first time via RootController(in case of accessing BC URL) or Gadgets (in case of accessing via Gadget Individual URL) 
	 */
	initUserPreferences : function(userPreferencesObject) {
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initUserPreferences()"));
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "childTaskCount").replace("{1}",JSON.stringify(userPreferencesObject)));
		if (this.userPreferences == null) {
			this.userPreferences = new Object();
		}
		for ( var preferenceName in userPreferencesObject) {
			if (userPreferencesObject.hasOwnProperty(preferenceName)) {
				var preference = userPreferencesObject[preferenceName];
				this.userPreferences[preferenceName] = preference;
			}
		}
		this.canViewInbox();
		this.cloneUserPreferences(); // Auto Clone user preferences
		this.initLocalPreferenceObject(); // Rewrite this method to initialize only necessary things.
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initUserPreferences()"));
	},
	
	/**
	 * 1. Update all the modified user preferences.
	 * 2. Trigger Callback method @callback
	 * 3. Trigger notification based on @notifyUpdatePreferences
	 */
			updatePreferences : function(callback, notifyUpdatePreferences) {
				
				this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updatePreferences()"));

				this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "notifyUpdatePreferences").replace("{1}",JSON.stringify(notifyUpdatePreferences)));
				
				var notifyPreferenceUpdate = notifyUpdatePreferences;
				var _callback = callback;
				var prefs = new Array;

				var _this = this;
				
				
				var preferenceTypeJSON = {"userPreferenceInput":[]};
				for(var newKey in this.userPreferences){
	 				if(this.userPreferences.hasOwnProperty(newKey)){
	 					for(var oldKey in this.userPreferencesClone){
	 						if (this.userPreferencesClone.hasOwnProperty(oldKey)&& newKey == oldKey) {
								if (Object.prototype.toString.call(this.userPreferences[newKey]) == '[object Array]'
									&& !(this.userPreferences[newKey].equals(this.userPreferencesClone[oldKey])) ) {
									prefs[newKey] = {"value" : this.userPreferences[newKey],"preferenceType" : "sbpmPreferences"};
								}else if(Object.prototype.toString.call(this.userPreferences[newKey]) != '[object Array]'){
									var newPreferenceValue = angular.copy(this.userPreferences[newKey]);
									if(this.utilService.getType(newPreferenceValue) == this.utilService.DATATYPE_CONSTANTS.OBJECT && Object.keys(newPreferenceValue).length >1){
									if(newPreferenceValue.value != this.userPreferencesClone[oldKey]){
										prefs[newKey] = {"value" : this.userPreferences[newKey].value,"preferenceType" : newPreferenceValue.preferenceType};
									}
									this.userPreferences[newKey] = newPreferenceValue.value;
								}else{
									if(this.userPreferences[newKey] != this.userPreferencesClone[oldKey]){
										prefs[newKey] = {"value" : this.userPreferences[newKey],"preferenceType" : "sbpmPreferences"};
										preferenceTypeJSON.userPreferenceInput.push({"preferenceName":newKey});
									}
								}
							}
						}
					
	 					}
	 				}
	 			}
				
				for( var i = 0 ; i < preferenceTypeJSON.userPreferenceInput.length ; i++ ){
					if(preferenceTypeJSON.userPreferenceInput[i].preferenceName === "TEUrl"){
						taskEngineConnectionStatus = TASK_ENGINE_STATUS.UNKNOWN;
						TEUrl = undefined;
						break;
					}
				}

				
				if(preferenceTypeJSON.userPreferenceInput.length > 0){
					var preferenceTypeJSONString = "{\"userPreferenceInput\":"
						+ JSON.stringify(preferenceTypeJSON.userPreferenceInput) + "}";
					
					this.restClient.invoke(REST_URLS.GET_USER_PREFRENECES_TYPES,function(response,status,headers,config){
						if(response){
							var preferenceTypeKeys = Object.keys(response);
							for(var i=0;i<preferenceTypeKeys.length;i++){
								if(prefs[preferenceTypeKeys] != undefined){
									prefs[preferenceTypeKeys]["preferenceType"] = response[preferenceTypeKeys[i]];
								}
							}
							_this.updatePreferenceInvokeREST(prefs,_this,_callback,notifyPreferenceUpdate);
						}
					},function(response,status,headers,config){
						_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.RESTCALL_ERROR + REST_URLS.GET_USER_PREFRENECES_TYPES.url});
					},"",preferenceTypeJSONString);
				}else{
					this.updatePreferenceInvokeREST(prefs,_this,_callback,notifyPreferenceUpdate);
				}
				
				this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updatePreferences()"));
			},
		
	// internal helper method for updatePreferences ()		
	updatePreferenceInvokeREST : function(prefs,context,_callback,_notifyPreferenceUpdate){
		var _this = context;
		var notifyPreferenceUpdate = _notifyPreferenceUpdate;
		var callback = _callback;
		
		
		var userPreferencesInput = new Array();
		for ( var key in prefs) {
			if (prefs.hasOwnProperty(key)) {
				userPreferencesInput.push({
					"preferenceName" : key,
					"preferenceValue" : prefs[key].value,
					"preferenceType" :prefs[key].preferenceType
				});
			}
		}

		var postJson = "{\"userPreferenceInput\":"
				+ JSON.stringify(userPreferencesInput) + "}";

		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "postJson").replace("{1}",JSON.stringify(postJson)));
		_this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.POST_USER_PREFERENCES.url));
		_this.restClient.invoke(REST_URLS.POST_USER_PREFERENCES,function(response, status, headers, config,scope) {
				_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.POST_USER_PREFERENCES.url).replace("{1}", JSON.stringify(response)));
				// rootService.updateUserPreferences(prefs);
				_this.cloneUserPreferences();
				if (notifyPreferenceUpdate == undefined
						|| notifyPreferenceUpdate)
					_this.eventBus
							.fireEvent(
									NotificationConstants.SUCCESS,
									MessageConstants.SERVER_SETTINGS);
				if (callback) {
					callback();
				}
			},function(response, status, headers, config, scope) {
				_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.POST_USER_PREFERENCES.url).replace("{1}", JSON.stringify(response)));
				_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":MessageConstants.RESTCALL_ERROR + REST_URLS.POST_USER_PREFERENCES.url});
				if (errorCallback != null) {
					errorCallback(response, status,
							headers, config, scope);
				}
				if (callback) {
					callback();
				}
			}, "", postJson);

	},		
			
			
	
	
	/**
	 * Update a preference
	 * @param preferenceName - name of the preferences to be updated
	 * @param preferenceValue - value of the preferences
	 * @param isNotify - Whether to trigger notification or not
	 * @param message - Notification Message
	 */
	updateUserPreference : function(preferenceName,preferenceValue,preferenceType,isNotify,message,eventObjectList) {
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateUserPreference()"));
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "preferenceName").replace("{1}",JSON.stringify(preferenceName)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "preferenceValue").replace("{1}",JSON.stringify(preferenceValue)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "preferenceType").replace("{1}",JSON.stringify(preferenceType)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isNotify").replace("{1}",JSON.stringify(isNotify)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "message").replace("{1}",JSON.stringify(message)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "eventObjectList").replace("{1}",JSON.stringify(eventObjectList)));
		
		var _isNotify = isNotify;
		var _this = this;
		var eventObjectList = eventObjectList;
		var userPreferencesInput = [];
		userPreferencesInput.push({"preferenceName" : preferenceName,"preferenceValue":preferenceValue,"preferenceType":preferenceType} );
		var postJSON ="{\"userPreferenceInput\":"+JSON.stringify(userPreferencesInput)+"}";
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "postJSON").replace("{1}",JSON.stringify(postJSON)));
		
		this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.POST_USER_PREFERENCES.url));
		this.restClient.invoke(REST_URLS.POST_USER_PREFERENCES,function(response,status,headers){
			_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.POST_USER_PREFERENCES.url).replace("{1}", JSON.stringify(response)));
			_this.userPreferences[preferenceName]=preferenceValue;
			if(_isNotify == true){
				if(message == undefined){
					message = MessageConstants.USER_PREFERENCE_UPDATE_NOTIFICATION;
				}
				_this.eventBus.fireEvent(NotificationConstants.SUCCESS,message);
			}
			if(_this.utilService.isDefined(eventObjectList) && _this.utilService.getType(eventObjectList) == _this.utilService.DATATYPE_CONSTANTS.ARRAY){
				for(var i=0;i<eventObjectList.length;i++){
					_this.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", eventObjectList[i].name).replace("{1}",JSON.stringify(eventObjectList[i].payload)));
					_this.eventBus.fireEvent(eventObjectList[i].name,eventObjectList[i].payload,eventObjectList[i].context);
				}
			}
		},function(response,status,headers){
			_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.POST_USER_PREFERENCES.url).replace("{1}", JSON.stringify(response)));
			_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":response});
		},PARAM_CONSTANTS.EMPTY,postJSON,this.rootScope);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateUserPreference()"));
	},
	
	
	/**
	 * Update a preference
	 * @param preferenceName - name of the preferences to be updated
	 * @param preferenceValue - value od the preferences
	 * @param isNotify - Whether to trigger notification or not
	 * @param message - Notification Message
	 */
	updateMultipleUserPreference : function(preferenceObjectList,isNotify,message,eventObjectList) {
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateMultipleUserPreference()"));

		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "preferenceObjectList").replace("{1}",JSON.stringify(preferenceObjectList)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isNotify").replace("{1}",JSON.stringify(isNotify)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "message").replace("{1}",JSON.stringify(message)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "eventObjectList").replace("{1}",JSON.stringify(eventObjectList)));
		
		var _isNotify = isNotify;
		var _this = this;
		var eventObjectList = eventObjectList;
		var _preferenceObjectList = preferenceObjectList;
		var userPreferencesInput = [];
		
		if(this.utilService.isDefined(preferenceObjectList) && this.utilService.getType(preferenceObjectList) == this.utilService.DATATYPE_CONSTANTS.ARRAY){
			for(var i=0;i<preferenceObjectList.length;i++){
				var preferenceObj = {"preferenceName" : preferenceObjectList[i]["preferenceName"],"preferenceValue":preferenceObjectList[i]["preferenceValue"]};
				if(this.utilService.isDefined(preferenceObjectList[i].preferenceType)){
					preferenceObj["preferenceType"] = preferenceObjectList[i].preferenceType;
				}else{
					preferenceObj["preferenceType"] = PREFERENCE_CONSTANTS.SBP_COMMON_PREFERENCES;
				}
				userPreferencesInput.push(preferenceObj);
			}
		}
		
		var postJSON ="{\"userPreferenceInput\":"+JSON.stringify(userPreferencesInput)+"}";
		//this.userPreferences[preferenceName]=preferenceValue;
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "postJSON").replace("{1}",JSON.stringify(postJSON)));
		
		this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.POST_USER_PREFERENCES.url));
		this.restClient.invoke(REST_URLS.POST_USER_PREFERENCES,function(response,status,headers){
			_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.POST_USER_PREFERENCES.url).replace("{1}", JSON.stringify(response)));
			_this.updateUserPreferenceCache(userPreferencesInput);
			if(_isNotify == true){
				if(message == undefined){
					message = MessageConstants.USER_PREFERENCE_UPDATE_NOTIFICATION;
				}
				_this.eventBus.fireEvent(NotificationConstants.SUCCESS,message);
			}
			if(_this.utilService.isDefined(eventObjectList) && _this.utilService.getType(eventObjectList) == _this.utilService.DATATYPE_CONSTANTS.ARRAY){
				for(var i=0;i<eventObjectList.length;i++){
					_this.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", eventObjectList[i].name).replace("{1}",JSON.stringify(eventObjectList[i].payload)));
					_this.eventBus.fireEvent(eventObjectList[i].name,eventObjectList[i].payload,eventObjectList[i].context);
				}
			}
		},function(response,status,headers){
			_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.POST_USER_PREFERENCES.url).replace("{1}", JSON.stringify(response)));
			_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":response});
		},PARAM_CONSTANTS.EMPTY,postJSON,this.rootScope);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateMultipleUserPreference()"));
	},
	
	/**
	 * Getters and Setters Section
	 */
	
	/**
	 * Get work stream hidden types object
	 * 
	 * @return workStreamHiddenTypes object
	 */
	getWorkStreamHiddenTypes : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getWorkStreamHiddenTypes()"));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getWorkStreamHiddenTypes()"));
		return this.workStreamHiddenTypes;
	},


	/**
	 * Set the work stream hidden types
	 * @param workStreamHiddenTypes - map of workstream hidden types
	 */
	setWorkStreamHiddenTypes : function(workStreamHiddenTypes){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setWorkStreamHiddenTypes()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "workStreamHiddenTypes").replace("{1}",JSON.stringify(workStreamHiddenTypes)));
		this.workStreamHiddenTypes = workStreamHiddenTypes;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setWorkStreamHiddenTypes()"));
	},
	
	
	/**
	 *  Get a user preference By Name 
	 *  @param Preference Name
	 *  @return Preference Value
	 */
	getUserPreferenceByName : function(preferenceName) {
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getUserPreferenceByName()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "preferenceName").replace("{1}",JSON.stringify(preferenceName)));
		
		for ( var i in this.userPreferences) {
			if (this.userPreferences.hasOwnProperty(i) && i == preferenceName) {
				return this.userPreferences[i];
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getUserPreferenceByName()"));
	},
	
	setUserPreferenceByName : function(preferenceName,preferenceValue){
		this.userPreferences[preferenceName] = preferenceValue;
		this.cloneUserPreferences();
	},
	
	/**
	 * Load a gadget user preference by list, if not present
	 * @param preferenceList - a list of preference objects
	 * e.g-> preference = {'preferenceName':preferenceName,preferenceType:preferenceType}
	 * @param gadgetId - unique id of the gadget to be updated 
	 */
	loadGadgetUserPreferences : function(preferenceList, gadgetId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "loadUserPreferenceByName"));
		var userPreferenceInput = new Array();
		for(var preference in preferenceList){
			if(preferenceList.hasOwnProperty(preference)){
				if(!this.checkIsPreferenceLoaded(preferenceList[preference]['preferenceName'])){
					userPreferenceInput.push(preferenceList[preference]);
				}
			}
		}
		
		//load the preferences if not present
		if(userPreferenceInput.length>0){
			var data = {"userPreferenceInput" : userPreferenceInput};
			var _this = this;
			this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url));
			this.restClient.invoke(REST_URLS.GET_MULTIPLE_USER_PREFRENECES,function(response){
				_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
				if(response){
					_this.setMultipleUserPreferences(response);
					_this.eventBus.fireEvent(EventConstants.LOADED_GADGET_PREFERENCES+"_"+gadgetId);
				}
			},function(response){
				_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url).replace("{1}", JSON.stringify(response)));
				_this.eventBus.fireEvent(NotificationConstants.ERROR, MessageConstants.RESTCALL_ERROR  +REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url);
			},PARAM_CONSTANTS.EMPTY,data);
		} else {
			this.eventBus.fireEvent(EventConstants.LOADED_GADGET_PREFERENCES+"_"+gadgetId);
		}
	},
	
	/**
	 * Get All the user preferences
	 * 
	 * @return user preference object
	 */
	getUserPreferences : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getUserPreferences()"));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getUserPreferences()"));
		return this.userPreferences;
	},
	
	/**
	 * Set All the user preferences
	 * 
	 * @param preferenceList object
	 */
	setUserPreferences : function(preferenceList) {
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setUserPreferences()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "preferenceList").replace("{1}",JSON.stringify(preferenceList)));
		
		for ( var i in preferenceList) {
			if (preferenceList.hasOwnProperty(i)) {
				if (this.utilService.getType(preferenceList[i]) == this.utilService.DATATYPE_CONSTANTS.OBJECT
						&& Object.keys(preferenceList[i]).length > 1) {
					this.userPreferences[i] = preferenceList[i].value;
				} else {
					this.userPreferences[i] = preferenceList[i];
				}
			}
		}
		this.cloneUserPreferences();
		this.initLocalPreferenceObject();
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setUserPreferences()"));
	},
	
	
	/**
	 * Save Multiple User preferences
	 */
	setMultipleUserPreferences : function(userPreferenceList,updateCache){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setMultipleUserPreferences()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "userPreferenceList").replace("{1}",JSON.stringify(userPreferenceList)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "updateCache").replace("{1}",JSON.stringify(updateCache)));
		
		if(userPreferenceList && userPreferenceList.constructor == Object){
			var keys = Object.keys(userPreferenceList);
			for(var i=0;i<keys.length;i++){
				var preferenceValue = userPreferenceList[keys[i]];
				if(this.utilService.getType(preferenceValue) == this.utilService.DATATYPE_CONSTANTS.ARRAY && preferenceValue.length ==1){
					preferenceValue = preferenceValue[0];
				}
				this.userPreferences[keys[i]] = preferenceValue;
				this.userPreferencesClone[keys[i]] = preferenceValue;
			}
		 this.cloneUserPreferences();
		 if(updateCache){
			 this.initLocalPreferenceObject();
		 }
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setMultipleUserPreferences()"));
	},
	
	/**
	 * Update the user preference Cache
	 * 
	 * @Param userPrefernceObjectList - List of user preference object in the following format
	 * E.x userPrefernceObjectList = [{"preferenceName1":"preferenceValue1"},{"preferenceName2":"preferenceValue2"}]
	 * 
	 * @Param isUpdateClone - Whether to update userPreferenceClone Object. By default clone is updated.
	 *   
	 */
	updateUserPreferenceCache : function(userPrefernceObjectList,isUpdateClone){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateUserPreferenceCache()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "userPrefernceObjectList").replace("{1}",JSON.stringify(userPrefernceObjectList)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isUpdateClone").replace("{1}",JSON.stringify(isUpdateClone)));
		
		if(!this.utilService.isNull(userPrefernceObjectList) && this.utilService.getType(userPrefernceObjectList) == this.utilService.DATATYPE_CONSTANTS.ARRAY){
			for(var i=0;i<userPrefernceObjectList.length;i++){
				this.userPreferences[userPrefernceObjectList[i].preferenceName] = userPrefernceObjectList[i].preferenceValue;
			}
			if(!isUpdateClone){
				this.cloneUserPreferences();
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateUserPreferenceCache()"));
	},
	
	/**
	 * Clone the user Preferences 
	 */
	cloneUserPreferences : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","cloneUserPreferences()"));
		this.userPreferencesClone = angular.copy(this.userPreferences);
		this.rootScope.userPreferences = this.userPreferences; // To support gadget framework.
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","cloneUserPreferences()"));
	},
	
	/**
	 * Gets custom user preference values as per user language
	 * @param preferenceName
	 * @param locale -- optional
	 */
	getCustomUserPreference : function(preferenceName, locale){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCustomUserPreference()"));
		if(!locale){
			var locale = this.utilService.isEmpty(language)?"default":language;
		}
		//check in cache first
		if(this.customUserPreferences.hasOwnProperty(preferenceName) && this.customUserPreferences[preferenceName]!=null){
			var preferences = this.customUserPreferences[preferenceName];
		} else {
			//gets value parsed from user preference
			try {
				var preferences = this.userPreferences[preferenceName]?JSON.parse(this.userPreferences[preferenceName]):null;
			} catch(InvalidJSONException){
				console.error("InvalidJSONException\tParams: preferenceName="+preferenceName);
				return this.userPreferences[preferenceName];
			}
			//update cache
			this.customUserPreferences[preferenceName] = preferences;
		}
		if(preferences && preferences.hasOwnProperty(locale)){
			return preferences[locale];
		} else if(preferences && preferences.hasOwnProperty("default")){
			return preferences["default"];
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getCustomUserPreference()"));
		return "";
	},
	
	
	
	/**
	 * Gets parsed custom user preference as per user locale
	 * @param jsonPreference - string in json format
	 * @param locale -- optional
	 */
	getParsedCustomUserPreference : function(jsonPreference, locale){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getParsedCustomUserPreference()"));
		if(!locale){
			var locale = this.utilService.isEmpty(language)?"default":language;
		}
		try {
			var preferences = jsonPreference?JSON.parse(jsonPreference):"";
		}catch(InvalidJSONException){
			console.error("InvalidJSONException\tParams: preferenceName="+jsonPreference);
			return jsonPreference;
		}
		if(preferences.hasOwnProperty(locale)){
			return preferences[locale];
		} else if(preferences.hasOwnProperty("default")){
			return preferences["default"];
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getParsedCustomUserPreference()"));
		return "";
	},
	
	/**
	 * Resets custom preferences
	 */
	resetCustomUserPreferences : function(){
		this.customUserPreferences = new Object();
	},
	
	/**
	 * Sets the current logged in user
	 * @param userId
	 */
	setCurrentUser : function(userId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setCurrentUser()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "userId").replace("{1}",JSON.stringify(userId)));
		this.currentUser = userId;
		this.setUserPreferenceByName(PREFERENCE_CONSTANTS.CUURENT_USER_ID,userId)
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setCurrentUser()"));
	},
	
	/**
	 * Gets the current logged in user
	 */
	getCurrentUser : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCurrentUser()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "currentUser").replace("{1}",JSON.stringify(this.currentUser)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getCurrentUser()"));
		return this.currentUser;
	},
	
	/**
	 * Gets the currentTime in milli second
	 */
	getCurrentTime : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCurrentTime()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "currentTimeMills").replace("{1}",JSON.stringify(this.currentTimeMills)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getCurrentTime()"));
		return this.currentTimeMills;
	},
	
	/**
	 * Sets the currentTime in milli second
	 */
	setCurrentTime : function(currentTimeMills){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setCurrentTime()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "currentTimeMills").replace("{1}",JSON.stringify(currentTimeMills)));
		this.currentTimeMills = currentTimeMills;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setCurrentTime()"));
	},
	
	/**
	 * Gets the Profile Picture for the given userID
	 */
	getUserProfilePicURL : function(userId) {
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getUserProfilePicURL()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "userId").replace("{1}",JSON.stringify(userId)));
		if (!(this.profilePicMap != null && this.profilePicMap.userId)) {
			this.profilePicMap[userId] = REST_URLS.PROFILE_PIC_GET.url + "/" + userId;
		}
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "profilePic").replace("{1}",JSON.stringify(this.profilePicMap[userId])));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getUserProfilePicURL()"));
		return this.profilePicMap[userId];
	},
	
	/**
	 * Get all the TLM Selected column list 
	 * @return Map of TLM Selected Column list.
	 * 
	 * key - tasktypeId
	 * value - list of selected Task list management columns 
	 */
	getTLMSelectedColumns : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMSelectedColumns()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedColumns").replace("{1}",JSON.stringify(this.tlmSelectedColumns)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMSelectedColumns()"));
		return this.tlmSelectedColumns;
	},
	
	getTLMNotSelectedColumns : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMNotSelectedColumns()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmNotSelectedColumns").replace("{1}",JSON.stringify(this.tlmNotSelectedColumns)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMNotSelectedColumns()"));
		return this.tlmNotSelectedColumns;
	},
	
	getTLMSelectedColumnsPerTaskType : function(taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMSelectedColumnsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedColumns").replace("{1}",JSON.stringify(this.tlmSelectedColumns[taskTypeId])));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMSelectedColumnsPerTaskType()"));
		return this.tlmSelectedColumns[taskTypeId];
	},
	
	getTLMNotSelectedColumnsPerTaskType : function(taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMNotSelectedColumnsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmNotSelectedColumns").replace("{1}",JSON.stringify(this.tlmNotSelectedColumns[taskTypeId])));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMNotSelectedColumnsPerTaskType()"));
		return this.tlmNotSelectedColumns[taskTypeId];
	},
	
	getTLMSelectedColumnsGlobal : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMSelectedColumnsGlobal()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedColumnsGlobal").replace("{1}",JSON.stringify(this.tlmSelectedColumnsGlobal)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMSelectedColumnsGlobal()"));
		return this.tlmSelectedColumnsGlobal;
	},
	
	getTLMSelectedColumnsGlobalPerTaskType : function(taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMSelectedColumnsGlobalPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedColumnsGlobal").replace("{1}",JSON.stringify(this.tlmSelectedColumnsGlobal[taskTypeId])));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMSelectedColumnsGlobalPerTaskType()"));
		return this.tlmSelectedColumnsGlobal[taskTypeId];
	},
	
	getTLMNotSelectedColumnsGlobal : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMNotSelectedColumnsGlobal()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmNotSelectedColumnsGlobal").replace("{1}",JSON.stringify(this.tlmNotSelectedColumnsGlobal)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMNotSelectedColumnsGlobal()"));
		return this.tlmNotSelectedColumnsGlobal;
	},
	
	getTLMSelectedBusinessDataColumns : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMSelectedBusinessDataColumns()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedBusinessDataColumns").replace("{1}",JSON.stringify(this.tlmSelectedBusinessDataColumns)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMSelectedBusinessDataColumns()"));
		return this.tlmSelectedBusinessDataColumns;
	},
	
	getTLMSelectedBusinessDataColumnsGlobal : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMSelectedBusinessDataColumnsGlobal()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedBusinessDataColumnsGlobal").replace("{1}",JSON.stringify(this.tlmSelectedBusinessDataColumnsGlobal)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMSelectedBusinessDataColumnsGlobal()"));
		return this.tlmSelectedBusinessDataColumnsGlobal;
	},
	
	getTLMNotSelectedColumnsGlobalPerTaskType : function(taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMNotSelectedColumnsGlobalPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmNotSelectedColumnsGlobal").replace("{1}",JSON.stringify(this.tlmNotSelectedColumnsGlobal[taskTypeId])));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMNotSelectedColumnsGlobalPerTaskType()"));
		return this.tlmNotSelectedColumnsGlobal[taskTypeId];
	},
	
	getTLMSelectedBusinessDataColumnsPerTaskType : function(taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMSelectedBusinessDataColumnsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMSelectedBusinessDataColumnsPerTaskType()"));
		return this.tlmSelectedBusinessDataColumns[taskTypeId];
	},
	
	getTLMNotSelectedBusinessDataColumnsPerTaskType : function(taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMNotSelectedBusinessDataColumnsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmNotSelectedBusinessDataColumns").replace("{1}",JSON.stringify(this.tlmNotSelectedBusinessDataColumns[taskTypeId])));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMNotSelectedBusinessDataColumnsPerTaskType()"));
		return this.tlmNotSelectedBusinessDataColumns[taskTypeId];
	},
	
	getTLMSelectedBusinessDataColumnsGlobalPerTaskType : function(taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMSelectedBusinessDataColumnsGlobalPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedBusinessDataColumnsGlobal").replace("{1}",JSON.stringify(this.tlmSelectedBusinessDataColumnsGlobal[taskTypeId])));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMSelectedBusinessDataColumnsGlobalPerTaskType()"));
		return this.tlmSelectedBusinessDataColumnsGlobal[taskTypeId];
	},
	
	getTLMNotSelectedBusinessDataColumnGlobalsPerTaskType : function(taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMNotSelectedBusinessDataColumnGlobalsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmNotSelectedBusinessDataColumnsGlobal").replace("{1}",JSON.stringify(this.tlmNotSelectedBusinessDataColumnsGlobal[taskTypeId])));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMNotSelectedBusinessDataColumnGlobalsPerTaskType()"));
		return this.tlmNotSelectedBusinessDataColumnsGlobal[taskTypeId];
	},
	
	getTLMBusinessDataFields : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMBusinessDataFields()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmBusinessDataFields").replace("{1}",JSON.stringify(this.tlmBusinessDataFields)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMBusinessDataFields()"));
		return this.tlmBusinessDataFields;
	},
	
	getTLMBusinessDataFieldsPerTaskType : function(taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMBusinessDataFieldsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmBusinessDataFields").replace("{1}",JSON.stringify(this.tlmBusinessDataFields[taskTypeId])));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMBusinessDataFieldsPerTaskType()"));
		return this.tlmBusinessDataFields[taskTypeId];
	},
	
	getTLMIndexedFields : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMIndexedFields()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmIndexedFields").replace("{1}",JSON.stringify(this.tlmIndexedFields)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMIndexedFields()"));
		return this.tlmIndexedFields;
	},
	
	getTLMIndexedFieldsPerTaskType : function(taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMIndexedFieldsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmIndexedFields").replace("{1}",JSON.stringify(this.tlmIndexedFields[taskTypeId])));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMIndexedFieldsPerTaskType()"));
		return this.tlmIndexedFields[taskTypeId];
	},
	
	getPLMNotSelectedColumns : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getPLMNotSelectedColumns()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "plmNotSelectedColumns").replace("{1}",JSON.stringify(this.plmNotSelectedColumns)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getPLMNotSelectedColumns()"));
		return this.plmNotSelectedColumns;
	},
	
	setTLMSelectedColumns : function(tlmSelectedColumns){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMSelectedColumns()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedColumns").replace("{1}",JSON.stringify(tlmSelectedColumns)));
		
		if(this.utilService.isEmpty(this.tlmSelectedColumns) || Object.keys(this.tlmSelectedColumns).length == 0){
			this.tlmSelectedColumns = tlmSelectedColumns;
		}else if(!this.utilService.isEmpty(tlmSelectedColumns)){ // This block executes if configure columns are not saved.
			var keys = Object.keys(tlmSelectedColumns);
			for(var i=0;i<keys.length;i++){
				this.tlmSelectedColumns[keys[i]] = tlmSelectedColumns[keys[i]];
			}
		}
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMSelectedColumns()"));
	},
	
	setTLMNotSelectedColumns : function(tlmNotSelectedColumns){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMNotSelectedColumns()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmNotSelectedColumns").replace("{1}",JSON.stringify(tlmNotSelectedColumns)));
		this.tlmNotSelectedColumns = tlmNotSelectedColumns;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMNotSelectedColumns()"));
	},
	
	setTLMSelectedColumnsPerTaskType : function(tlmSelectedColumns,taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMSelectedColumnsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedColumns").replace("{1}",JSON.stringify(tlmSelectedColumns)));
		this.tlmSelectedColumns[taskTypeId] = tlmSelectedColumns;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMSelectedColumnsPerTaskType()"));
	},
	
	setTLMNotSelectedColumnsPerTaskType : function(tlmNotSelectedColumns,taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMNotSelectedColumnsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmNotSelectedColumns").replace("{1}",JSON.stringify(tlmNotSelectedColumns)));
		this.tlmNotSelectedColumns[taskTypeId] = tlmNotSelectedColumns;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMNotSelectedColumnsPerTaskType()"));
	},
	
	setTLMSelectedColumnsGlobal : function(tlmSelectedColumnsGlobal){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMSelectedColumnsGlobal()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedColumnsGlobal").replace("{1}",JSON.stringify(tlmSelectedColumnsGlobal)));
		
		if(this.utilService.isEmpty(this.tlmSelectedColumnsGlobal) || Object.keys(this.tlmSelectedColumnsGlobal).length == 0){
			this.tlmSelectedColumnsGlobal = tlmSelectedColumnsGlobal;
		}else if(!this.utilService.isEmpty(tlmSelectedColumnsGlobal)){ // This block executes if configure columns are not saved.
			var keys = Object.keys(tlmSelectedColumnsGlobal);
			for(var i=0;i<keys.length;i++){
				this.tlmSelectedColumnsGlobal[keys[i]] = tlmSelectedColumnsGlobal[keys[i]];
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMSelectedColumnsGlobal()"));
	},
	
	setTLMSelectedColumnsGlobalPerTaskType : function(tlmSelectedColumnsGlobal,taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMSelectedColumnsGlobalPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedColumnsGlobal").replace("{1}",JSON.stringify(tlmSelectedColumnsGlobal)));
		this.tlmSelectedColumnsGlobal[taskTypeId] = tlmSelectedColumnsGlobal;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMSelectedColumnsGlobalPerTaskType()"));
	},
	
	setTLMNotSelectedColumnsGlobal : function(tlmNotSelectedColumnsGlobal){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMNotSelectedColumnsGlobal()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmNotSelectedColumnsGlobal").replace("{1}",JSON.stringify(tlmNotSelectedColumnsGlobal)));
		this.tlmNotSelectedColumnsGlobal = tlmNotSelectedColumnsGlobal;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMNotSelectedColumnsGlobal()"));
	},
	
	setTLMNotSelectedColumnsGlobalPerTaskType : function(tlmNotSelectedColumnsGlobal,taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMNotSelectedColumnsGlobalPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmNotSelectedColumnsGlobal").replace("{1}",JSON.stringify(tlmNotSelectedColumnsGlobal)));
		this.tlmNotSelectedColumnsGlobal[taskTypeId] = tlmNotSelectedColumnsGlobal;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMNotSelectedColumnsGlobalPerTaskType()"));
	},
	
	setTLMSelectedBusinessDataColumns : function(tlmSelectedBusinessDataColumns){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMSelectedBusinessDataColumns()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedBusinessDataColumns").replace("{1}",JSON.stringify(tlmSelectedBusinessDataColumns)));
		
		if(this.utilService.isEmpty(this.tlmSelectedBusinessDataColumns) || Object.keys(this.tlmSelectedBusinessDataColumns).length == 0){
			this.tlmSelectedBusinessDataColumns = tlmSelectedBusinessDataColumns;
		}else if(!this.utilService.isEmpty(tlmSelectedBusinessDataColumns)){ // This block executes if configure columns are not saved.
			var keys = Object.keys(tlmSelectedBusinessDataColumns);
			for(var i=0;i<keys.length;i++){
				this.tlmSelectedBusinessDataColumns[keys[i]] = tlmSelectedBusinessDataColumns[keys[i]];
			}
		}
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMSelectedBusinessDataColumns()"));
	},
	
	setTLMSelectedBusinessDataColumnsGlobal : function(tlmSelectedBusinessDataColumnsGlobal){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMSelectedBusinessDataColumnsGlobal()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedBusinessDataColumnsGlobal").replace("{1}",JSON.stringify(tlmSelectedBusinessDataColumnsGlobal)));
		
		if(this.utilService.isEmpty(this.tlmSelectedBusinessDataColumnsGlobal) || Object.keys(this.tlmSelectedBusinessDataColumnsGlobal).length == 0){
			this.tlmSelectedBusinessDataColumnsGlobal = tlmSelectedBusinessDataColumnsGlobal;
		}else if(!this.utilService.isEmpty(tlmSelectedBusinessDataColumnsGlobal)){
			var keys = Object.keys(tlmSelectedBusinessDataColumnsGlobal);
			for(var i=0;i<keys.length;i++){
				this.tlmSelectedBusinessDataColumnsGlobal[keys[i]] = tlmSelectedBusinessDataColumnsGlobal[keys[i]];
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMSelectedBusinessDataColumnsGlobal()"));
	},
	
	setTLMSelectedBusinessDataColumnsPerTaskType : function(tlmSelectedBusinessDataColumns,taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMSelectedBusinessDataColumnsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedBusinessDataColumns").replace("{1}",JSON.stringify(tlmSelectedBusinessDataColumns)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMSelectedBusinessDataColumnsPerTaskType()"));
		this.tlmSelectedBusinessDataColumns[taskTypeId] = tlmSelectedBusinessDataColumns;
	},
	
	setTLMNotSelectedBusinessDataColumnsPerTaskType : function(tlmNotSelectedBusinessDataColumns,taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMNotSelectedBusinessDataColumnsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmNotSelectedBusinessDataColumns").replace("{1}",JSON.stringify(tlmNotSelectedBusinessDataColumns)));
		this.tlmNotSelectedBusinessDataColumns[taskTypeId] = tlmNotSelectedBusinessDataColumns;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMNotSelectedBusinessDataColumnsPerTaskType()"));
	},
	
	setTLMSelectedBusinessDataColumnsGlobalPerTaskType : function(tlmSelectedBusinessDataColumnsGlobal,taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMSelectedBusinessDataColumnsGlobalPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSelectedBusinessDataColumnsGlobal").replace("{1}",JSON.stringify(tlmSelectedBusinessDataColumnsGlobal)));
		this.tlmSelectedBusinessDataColumnsGlobal[taskTypeId] = tlmSelectedBusinessDataColumnsGlobal;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMSelectedBusinessDataColumnsGlobalPerTaskType()"));
	},
	
	setTLMNotSelectedBusinessDataColumnGlobalsPerTaskType : function(tlmNotSelectedBusinessDataColumnsGlobal,taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMNotSelectedBusinessDataColumnGlobalsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmNotSelectedBusinessDataColumnsGlobal").replace("{1}",JSON.stringify(tlmNotSelectedBusinessDataColumnsGlobal)));
		this.tlmNotSelectedBusinessDataColumnsGlobal[taskTypeId] = tlmNotSelectedBusinessDataColumnsGlobal;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMNotSelectedBusinessDataColumnGlobalsPerTaskType()"));
	},
	
	setTLMBusinessDataFields : function(tlmBusinessDataFields){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMBusinessDataFields()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmBusinessDataFields").replace("{1}",JSON.stringify(tlmBusinessDataFields)));
		this.tlmBusinessDataFields = tlmBusinessDataFields;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMBusinessDataFields()"));
	},
	
	setTLMBusinessDataFieldsPerTaskType : function(tlmBusinessDataFields,taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMBusinessDataFieldsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmBusinessDataFields").replace("{1}",JSON.stringify(tlmBusinessDataFields)));
		this.tlmBusinessDataFields[taskTypeId] = tlmBusinessDataFields;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMBusinessDataFieldsPerTaskType()"));
	},
	
	setTLMIndexedFields : function(tlmIndexedFields){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMIndexedFields()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmIndexedFields").replace("{1}",JSON.stringify(tlmIndexedFields)));
		this.tlmIndexedFields = tlmIndexedFields;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMIndexedFields()"));
	},
	
	setTLMIndexedFieldsPerTaskType : function(tlmIndexedFields,taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMIndexedFieldsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmIndexedFields").replace("{1}",JSON.stringify(tlmIndexedFields)));
		this.tlmIndexedFields[taskTypeId] = tlmIndexedFields;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMIndexedFieldsPerTaskType()"));
	},
	
	setPLMNotSelectedColumns : function(plmNotSelectedColumns){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setPLMNotSelectedColumns()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "plmNotSelectedColumns").replace("{1}",JSON.stringify(plmNotSelectedColumns)));
		this.plmNotSelectedColumns = plmNotSelectedColumns;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setPLMNotSelectedColumns()"));
	},
	
	getTLMColumnList : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMColumnList()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmColumnsList").replace("{1}",JSON.stringify(this.tlmColumnsList)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMColumnList()"));
		return angular.copy(this.tlmColumnsList);
	},
	
	getTLMDefaultColumns : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMDefaultColumns()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmDefaultColumns").replace("{1}",JSON.stringify(this.tlmDefaultColumns)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMDefaultColumns()"));
		return angular.copy(this.tlmDefaultColumns);
	},
	
	getPLMDefaultColumns : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getPLMDefaultColumns()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "plmDefaultColumns").replace("{1}",JSON.stringify(this.plmDefaultColumns)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getPLMDefaultColumns()"));
		return angular.copy(this.plmDefaultColumns);
	},
	
	getListManagementMaxColumns :function(source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getListManagementMaxColumns()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initOrSetLocalPreferenceByName()"));
		if(source){
			this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "listManagementMaxColumns").replace("{1}",JSON.stringify(this.listManagementMaxColumns[source])));
			return this.listManagementMaxColumns[source];
		}else{
			this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "listManagementMaxColumns").replace("{1}",JSON.stringify(this.listManagementMaxColumns)));
			return this.listManagementMaxColumns;
		}
	},
	
	getConstantValue : function(source,message){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getConstantValue()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "message").replace("{1}",JSON.stringify(message)));
		var constantSource = eval(source);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getConstantValue()"));
		return angular.copy(constantSource[message]);
	},
	
	getTLMGridColumnsPerTaskType : function(taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMGridColumnsPerTaskType()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		var gridColumns = [];
		var taskInfoColumns = this.getTLMSelectedColumnsPerTaskType(taskTypeId);
		var businessDataColumns = this.getTLMSelectedBusinessDataColumnsPerTaskType(taskTypeId);
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskInfoColumns").replace("{1}",JSON.stringify(taskInfoColumns)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "businessDataColumns").replace("{1}",JSON.stringify(businessDataColumns)));
		if(this.utilService.getType(taskInfoColumns) == this.utilService.DATATYPE_CONSTANTS.ARRAY){
			gridColumns = gridColumns.concat(taskInfoColumns);
		}
		if(this.utilService.getType(businessDataColumns) == this.utilService.DATATYPE_CONSTANTS.ARRAY){
			gridColumns = gridColumns.concat(businessDataColumns);
		}
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "gridColumns").replace("{1}",JSON.stringify(gridColumns)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMGridColumnsPerTaskType()"));
		return gridColumns;
	},
	
	getCalendarTaskSearchQueryTemplate : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCalendarTaskSearchQueryTemplate()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "calendarTaskSearchQueryTemplate").replace("{1}",JSON.stringify(this.calendarTaskSearchQueryTemplate)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getCalendarTaskSearchQueryTemplate()"));
		return angular.copy(this.calendarTaskSearchQueryTemplate);
	},
	
	checkIsPreferenceLoaded : function(preferenceNameList){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","checkIsPreferenceLoaded()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "preferenceNameList").replace("{1}",JSON.stringify(preferenceNameList)));
		
		if(this.utilService.getType(preferenceNameList) == this.utilService.DATATYPE_CONSTANTS.ARRAY){
			for(var i=0;i<preferenceNameList.length;i++){
				if(!this.utilService.isDefined(this.getUserPreferenceByName(preferenceNameList[i]))){
					this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","checkIsPreferenceLoaded()"));
					return false;
				}
			}
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","checkIsPreferenceLoaded()"));
			return true;
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","checkIsPreferenceLoaded()"));
		return false;
	},
	
	getDashboardList : function(successCallback, errorCallback){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getDashboardList()"));
		var parameters = [{name : "properties",value :QUERY_CONSTANTS.DASHBOARD_DEFAULT_PARAMS}];
		var _this = this;
		var _successCallback = successCallback;
		var _errorCallback = errorCallback;

		this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_DASHBOARDS_LIST.url));
		this.restClient.invoke(REST_URLS.GET_DASHBOARDS_LIST, function(response,status, headers, config) {
			_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_DASHBOARDS_LIST.url).replace("{1}", JSON.stringify(response)));
			if(response){
				if(response.accessPermission){
					_this.dashboardContainer.accessPermission = response.accessPermission;
				}
				if(!_this.utilService.isNull(response.dashboardGroupList)){
					_this.dashboardContainer.dashboardGroupList =  _this.utilService.convertObjectToArray(response.dashboardGroupList);
					for(var i=0;i<_this.dashboardContainer.dashboardGroupList.length;i++){
						// placeholder depends on the use case remove it from UI or from the REST
						/*if(_this.dashboardContainer.dashboardGroupList[i].groupName == "root"){
							_this.dashboardContainer.dashboardGroupList[i].groupName == "";
						}*/
						var dashboardList = _this.dashboardContainer.dashboardGroupList[i].dashboardList;
						if(_this.utilService.isDefined(dashboardList)){
							_this.dashboardContainer.dashboardGroupList[i].dashboardList = _this.utilService.convertObjectToArray(_this.dashboardContainer.dashboardGroupList[i].dashboardList); 
							for( var j=0; j<_this.dashboardContainer.dashboardGroupList[i].dashboardList.length; j++) { 
								_this.dashboardContainer.dashboardGroupList[i].dashboardList[j].dashboardTitles = _this.utilService.convertObjectToArray(_this.dashboardContainer.dashboardGroupList[i].dashboardList[j].dashboardTitles);
								_this.dashboardContainer.dashboardGroupList[i].dashboardList[j].dashboardTitles.forEach( function(value, key, map){
									if(value.language == _this.userPreferences.currentUserLocale ) {
										_this.dashboardContainer.dashboardGroupList[i].dashboardList[j].dashboardDisplayName = value.title;
									}									
								});
								if(_this.dashboardContainer.dashboardGroupList[i].dashboardList[j].dashboardDisplayName === undefined) {
									_this.dashboardContainer.dashboardGroupList[i].dashboardList[j].dashboardDisplayName = _this.dashboardContainer.dashboardGroupList[i].dashboardList[j].dashboardTitle;
								}
							}
						}else{
							_this.dashboardContainer.dashboardGroupList[i].dashboardList = [];
						}
						  
					}
				}else{
					_this.dashboardContainer.dashboardGroupList = [];
				}
				if(_successCallback){
					_successCallback();
				}
			}
		}, function(response,status, headers, config) {
			_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_DASHBOARDS_LIST.url).replace("{1}", JSON.stringify(response)));
			if(response && response.message && response.message.length >0){
				_this.eventBus.fireEvent(NotificationConstants.ERROR,{"message":response.message});
			}else{
				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.GET_DASHBOARDS.url});
			}
			if(_errorCallback){
				_errorCallback();
			}
		},parameters);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getDashboardList()"));
	},
	
		
	getTaskStatusIconByName : function(statusName){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTaskStatusIconByName()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "statusName").replace("{1}",JSON.stringify(statusName)));
		
		if (statusName == 'active' || statusName == 'resubmitted') {
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",'bc-img-task-status-active'));
			return 'bc-img-task-status-active';
		}else if (statusName == 'new') {
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",'bc-img-task-status-new'));
			return 'bc-img-task-status-new';
		} else if (statusName == 'suspended') {
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",'bc-img-task-status-suspended'));
			return 'bc-img-task-status-suspended';
		} else if (statusName == 'cancelled') {
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",'bc-img-task-status-cancelled'));
			return 'bc-img-task-status-cancelled';
		} else if (statusName == 'completed') {
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",'bc-img-task-status-completed'));
			return 'bc-img-task-status-completed';
		} else if (statusName == 'error') {
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",'bc-img-task-status-error'));
			return 'bc-img-task-status-error';
		} else if (statusName == 'expired') {
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",'bc-img-task-status-expired'));
			return 'bc-img-task-status-expired';
		} else if (statusName == 'scheduled') {
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",'bc-img-task-status-scheduled'));
			return 'bc-img-task-status-scheduled';
		} else if (PROCESS_STATUS_RUNNING.indexOf(statusName) > -1) {
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",'bc-img-task-status-active'));
			return 'bc-img-task-status-active';
		} else if (PROCESS_STATUS_FAILED.indexOf(statusName) > -1) {
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",'bc-img-task-status-error'));
			return 'bc-img-task-status-error';
		} else if (PROCESS_STATUS_OTHERS.indexOf(statusName) > -1) {
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",'bc-img-task-status-others'));
			return 'bc-img-task-status-others';
		} else if (PROCESS_STATUS_COMPLETED.indexOf(statusName) > -1) {
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",'bc-img-task-status-completed'));
			return 'bc-img-task-status-completed';
		}else if(statusName == 'open'){
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",'bc-img-task-status-active'));
			return 'bc-img-task-status-active';
		}else {
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",'bc-img-task-status-others'));
			return 'bc-img-task-status-others';
		}
	},
	
	canViewInbox : function(){
		var TEUrl = this.getUserPreferenceByName("TEUrl");
		if(this.utilService.isEmpty(TEUrl))
			this.viewInboxTab = false;
		else 
			this.viewInboxTab = true;
	},
	
	setBCAppsOnly : function(bcAppsOnly){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setBCAppsOnly()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "bcAppsOnly").replace("{1}",JSON.stringify(bcAppsOnly)));
		this.bcAppsOnly = bcAppsOnly;
		this.canViewInbox();
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setBCAppsOnly()"));
	},
	
	getBCAppsOnly : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getBCAppsOnly()"));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getBCAppsOnly()").replace("{1}",this.bcAppsOnly));
		return this.bcAppsOnly;
	},
	
	setCurrentUserDisplayName : function(userName){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setCurrentUserDisplayName()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "userName").replace("{1}",JSON.stringify(userName)));
		this.currentUserDisplayName = userName;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setCurrentUserDisplayName()"));
	},
	
	getCurrentUserDisplayName : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCurrentUserDisplayName()"));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getCurrentUserDisplayName()").replace("{1}",this.currentUserDisplayName));
		return this.currentUserDisplayName;
	},
	
	setUserRoles : function() {
		var _this = this;
		_this.restClient.invoke(REST_URLS.USER_PROFILE_ROLES,function(response) {
							if(typeof response !="undefined" && typeof response.principalList !="undefined"){
								if(typeof response.principalList =="string"){
									_this.userRoles.push(response.principalList);
								}else{
									_this.userRoles = response.principalList;
								}
							}
						},
						function(response, status, headers, config,	$scope) {
							_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.USER_PROFILE_ROLES.url});
						}, null, null, null, null);
	},
	
	getUserRoles : function(){
		return this.userRoles;
	},

	setUserGroups : function() {
		var _this = this;
		_this.restClient.invoke(REST_URLS.USER_PROFILE_GROUPS,function(response) {
							if(typeof response !="undefined" && typeof response.principalList !="undefined"){
								if(typeof response.principalList =="string" ){
									_this.userGroups.push(response.principalList);
								}else {
									_this.userGroups = response.principalList;
								}
							}
						},
						function(response, status, headers, config,$scope) {
							var message = MessageConstants.RESTCALL_ERROR  + REST_URLS.USER_PROFILE_GROUPS.url;
							if(response && response.message){
								message = response.message;
							}else if(response){
								message = response;
							}
							_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":message});
						}, null, null, null, null);
	},
	
	getUserGroups :function(){
		return this.userGroups;
	}, 
	
	sendOutlookReminder : function(event){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","sendOutlookReminder()"));
		
		var target = event.target;
		var taskId = jQuery(target).attr('data-item');
		var parameters = [{'name':'taskId','value':taskId}];
		var _this = this;
		
		this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.SEND_TASK_REMINDER.url));
		this.restClient.invoke(REST_URLS.SEND_TASK_REMINDER,function(response,status,headers,config){
		  _this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.SEND_TASK_REMINDER.url).replace("{1}", JSON.stringify(response)));
		  if(response && response.status == 'success'){
			  _this.eventBus.fireEvent(NotificationConstants.SUCCESS,MessageConstants.TASK_REMINDER_SUCCESS_NOTIFICATION);
			  jQuery(target).replaceWith('<i class="fa fa-check-circle fa-1x" style="color:#46bb5c;">Sent</i>')
		  }
		  else 
			  _this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.SEND_TASK_REMINDER_ERROR + ": " + response});
		},function(response,status,headers,config){
			_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.SEND_TASK_REMINDER.url).replace("{1}", JSON.stringify(response)));
			_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.SEND_TASK_REMINDER_ERROR + ": " + response});
		},parameters);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","sendOutlookReminder()"));
	},
	
	
	getTaskTypeDefaultColumnValueByTaskInfo : function(taskInfo){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTaskTypeDefaultColumnValueByTaskInfo()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskInfo").replace("{1}",JSON.stringify(taskInfo)));
		
		var taskInfoObject = {"name" : taskInfo.name,"customTaskID":taskInfo.customTaskID,"id":taskInfo.id};
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskInfo").replace("{1}",JSON.stringify(taskInfoObject)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTaskTypeDefaultColumnValueByTaskInfo()"));
		return this.getTaskTypeDefaultColumnValueByObject(taskInfoObject);
	},
	
	getTaskTypeDefaultColumnValueByObject : function(taskInfo){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTaskTypeDefaultColumnValueByObject()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskInfo").replace("{1}",JSON.stringify(taskInfo)));
		
		if(this.utilService.getType(taskInfo) == this.utilService.DATATYPE_CONSTANTS.OBJECT){
			var defaultColumn = this.getUserPreferenceByName(PREFERENCE_CONSTANTS.TASKTYPE_DEFAULT_ID);
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","initOrSetLocalPreferenceByName()").replace("{1}",JSON.stringify(defaultColumn)));
			return (defaultColumn == TASK_ID_DISPLAY_CONSTANT.TASK_NAME  && taskInfo.name && taskInfo.name.trim().length > 0) ? taskInfo.name :
				(defaultColumn == TASK_ID_DISPLAY_CONSTANT.CUSTOM_ID  && taskInfo.customTaskID && taskInfo.customTaskID.trim().length > 0 ? taskInfo.customTaskID : taskInfo.id);
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTaskTypeDefaultColumnValueByObject()"));
		return "";
	},

	deleteDashboardWithDialog : function(dashboard,dialogMessage, type){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","deleteDashboard()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "dashboardID").replace("{1}",JSON.stringify(dashboard.dbID)));
		var _this = this;
		var _dashboardID = dashboard.dbID;
		var dashboardName = "";
		if(type === "dashboardGroup"){
			dialogMessage = dialogMessage.replace("{0}", dashboard.groupName);
			dialogMessage = dialogMessage.replace("{1}", dashboard.dashboardList.length);
			dashboardName = dashboard.groupName;
		} else {
			dialogMessage = dialogMessage.replace("{0}", dashboard.dashboardTitle);
			dashboardName = dashboard.dashboardTitle;
		}
		var dashboardParams = {
			"dashboardID" : _dashboardID,
			"dashboardName" : dashboardName,
			"type" : type
		};
		this.partialsLoaderService.launchConfirmDialog(dialogMessage, this.deleteDashboard,null,dashboardParams,_this);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","deleteDashboard()"));
	},
	
	deleteDashboard : function(dashboardParams, context){
		var localDashboardID = dashboardParams.dashboardID;
		var localDashboardName = dashboardParams.dashboardName;
		var localType = dashboardParams.type;
		var _this = this;
		if(context){			
			_this = context;
		}

		_this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.DELETE_DASHBOARD.url));
		_this.restClient.invoke(REST_URLS.DELETE_DASHBOARD,function(response,status,headers,config){
			_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.DELETE_DASHBOARD.url).replace("{1}", JSON.stringify(response)));
			
			var assignedAppSpaces = _this.rootService.getAllUserPreferences().assignedAppSpaces;
			if(assignedAppSpaces != null){				
				if(assignedAppSpaces.contains(localDashboardID)){
					jsonObj = JSON.parse(assignedAppSpaces);
					path = "/apps/"+_dashboardID+"/";
					var keys = Object.keys(jsonObj);
					var values = Object.values(jsonObj);
					var index = values.indexOf(path);
					delete jsonObj[keys[index]];
					_this.rootService.updateUserPreference("assignedAppSpaces", JSON.stringify(jsonObj), false);
				}
			}
			
			if(response && response.message && localType === "dashboard"){
				var message = _this.i18n.SBPCORI0903;
				message = message.replace("{0}", localDashboardName);
				_this.eventBus.fireEvent(NotificationConstants.SUCCESS, message);
			}
			if(response && response.message && localType === "dashboardGroup"){
				var message = _this.i18n.SBPCORI1141;
				message = message.replace("{0}", localDashboardName);
				_this.eventBus.fireEvent(NotificationConstants.SUCCESS, message);
			}
			if(_this.$location.$$path){ // reset the path to default if the deleted dashboard is selected one.
				var path = _this.$location.$$path.split("/");
				if(path.length >2 && path[path.length-2] == localDashboardID){
					_this.$location.path("");
				}
			}	
		},function(response,status,headers,config){
			_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.DELETE_DASHBOARD.url).replace("{1}", JSON.stringify(response)));
			if(response && response.message){
				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":response.message})
			}else{
				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.DELETE_DASHBOARD.url});
			}
		},"","","",localDashboardID);
	},
	
	routeToHomePage : function(){
		var _this = this;
		_this.restClient.invoke(REST_URLS.GET_HOME_PAGE, function(response,status, headers, config,scope){
			console.log("Routing to : "+response.landingPage[0])
			_this.$location.url(response.landingPage[0]);
		}, function(response,status, headers, config,scope){
			
		});
	},
	
	routeToLandingPage : function(){
		var _this = this;
		
		_this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","routeToLandingPage()"));
		var landingPageURL = _this.getUserPreferenceByName("landingPageURL"); 
		_this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "landingPageURL").replace("{1}",landingPageURL));
		
		var dashboardId = landingPageURL.split('/')[2];
		
		_this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.GET_DASHBOARDS.url));
		_this.restClient.invoke(REST_URLS.GET_DASHBOARDS, function(response,status, headers, config,scope) {
			_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_DASHBOARDS.url).replace("{1}", JSON.stringify(response)));
			_this.$location.url(landingPageURL);
		}, function(response,status, headers, config,scope) {
			_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_DASHBOARDS.url).replace("{1}", JSON.stringify(response)));
			//_this.eventBus.fireEvent(NotificationConstants.ERROR,"Your landing page AppSpace doesn't exist or You don't have the permission");
			var params = {};
			params.disableCancel = true;
			_this.partialsLoaderService.launchConfirmDialog(_this.i18n["SBPCORI1013"],
						null, null, params);
			var preferenceObjectList = [];
			preferenceObjectList.push({"preferenceName":"landingPageURL","preferenceValue":"/","preferenceType":"sbpmPreferences"});
			_this.updateMultipleUserPreference(preferenceObjectList);
			_this.routeToAssignedAppSpace();
		},"","","",dashboardId);
	},
	
	routeToAssignedAppSpace : function(){
		var _this = this;
		
		var currentUser = _this.getUserPreferenceByName(PREFERENCE_CONSTANTS.CUURENT_USER_ID).toLowerCase();
		var currentUserRoles = _this.getUserRoles();
		var currentUserGroups = _this.getUserGroups();
		var assignedAppSpaces = _this.getUserPreferenceByName("assignedAppSpaces"); 
		
		if(assignedAppSpaces != null){			
			var assignedAppSpace = JSON.parse(assignedAppSpaces);
			var currentUserAppSpace = assignedAppSpace[currentUser];
			if(!currentUserAppSpace){
				for(var i = 0 ; i < currentUserRoles.length; i++){
					currentUserAppSpace = assignedAppSpace[currentUserRoles[i]];
					if(currentUserAppSpace) break;
				}
			}
			if(!currentUserAppSpace){
				for(var i = 0 ; i < currentUserGroups.length; i++){
					currentUserAppSpace = assignedAppSpace[currentUserGroups[i]];
					if(currentUserAppSpace) break;
				}
			}
			if(currentUserAppSpace){
				var dashboardId = currentUserAppSpace.dbID;
				
				_this.restClient.invoke(REST_URLS.GET_DASHBOARDS, function(response,status, headers, config) {
					if(currentUserAppSpace.userAlias)
						_this.$location.url("/apps/"+currentUserAppSpace.userAlias+"/");
					else
						_this.$location.url("/apps/"+currentUserAppSpace.dbID+"/");
				}, function(response,status, headers, config) {
					_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_DASHBOARDS.url).replace("{1}", JSON.stringify(response)));
					return;
				},"","","",dashboardId);
				
			}
		}
		
	},
	
	routeToAppManagement : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","routeToAppManagement"));
		var _this = this;
		this.restClient.invoke(REST_URLS.GET_USER_PREFERENCES, 
				function(response, status, headers, config){
					_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_USER_PREFERENCES.url).replace("{1}", JSON.stringify(response)));
					
					if(response.landingPageURL !=null && response.landingPageURL !="/"){
						_this.routeToLandingPage();
					}
					else {
						var assignedAppSpaces = _this.getUserPreferenceByName("assignedAppSpaces");
						if(assignedAppSpaces != null){
							_this.routeToAssignedAppSpace();
						} else {
							if(response.landingPage){
								_this.$location.url(response.landingPage);
							}else {
								_this.$location.url("/");
							}
						}
					}
				},
				function(response, status, headers, config){
					this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_USER_PREFERENCES.url).replace("{1}", JSON.stringify(response)));
					this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.GET_USER_PREFERENCES.url,"source":"sharedService"});
				},null,null,null);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","routeToAppManagement"));
	},
	
	/**
	 * get previous page
	 */
	getPreviousPage : function(){
		return this.previousPage;
	},
	/**
	 * set previous page
	 */
	setPreviousPage : function(previousPageLink){
		this.previousPage = previousPageLink;
	},
	
	/**
	 * Go back to previous page, if set
	 */
	routeToPreviousPage : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","routeToPreviousPage()"));
		if(this.previousPage){
			this.$location.url(this.previousPage);
		} else {
			this.routeToAppManagement();
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","routeToPreviousPage()"));
	},
	
	getPriorityName : function(priority){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getPriorityName()"));
		var priorityName;
		if(priority==0){
			priorityName = 'None';
		}
		else if(priority==1){
			priorityName = '1-Critical';
		}
		else if(priority==2){
			priorityName = '2-High';
		}
		else if(priority==3){
			priorityName = '3-Medium';
		}
		else if(priority==4){
			priorityName = '4-Low';
		}else{
			priorityName = 'Priority';
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getPriorityName()").replace("{1}",JSON.stringify(priorityName)));
		return priorityName;
	},
	
	
	initLocalizedDictionary : function(dictionary){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initLocalizedDictionary()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "dictionary").replace("{1}",JSON.stringify(dictionary)));
		
		this.i18n = dictionary;
		this.initNotificationMessageConstants();
		this.initTooltipConstants();
		this.initMessageConstants();
		this.initCustomizeLandingPageConstants();
		this.initHeaderConstants();
		this.initLabelConstants();
		this.initTabConstants();
		this.initFieldConstants();
		this.initPlaceholderConstants();
		this.initValidationErrorConstants();
		this.initColorConstants();
		this.initBadgeConstants();
		this.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.LOCALIZATION_CONSTANTS_INITIALIZED));
		this.eventBus.fireEvent(EventConstants.LOCALIZATION_CONSTANTS_INITIALIZED);
		this.i18nLoaded = true;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initLocalizedDictionary()"));
	},
	
	initTooltipConstants : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initTooltipConstants()"));
		var keys = Object.keys(TooltipConstants);
		for(var i=0;i<keys.length;i++){
			TooltipConstants[keys[i]] = this.i18n[TooltipConstants[keys[i]]];
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initTooltipConstants()"));
	},
	
	initNotificationMessageConstants : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initNotificationMessageConstants()"));
		var keys = Object.keys(NotificationMessageConstants);
		for(var i=0;i<keys.length;i++){
			NotificationMessageConstants[keys[i]] = this.i18n[NotificationMessageConstants[keys[i]]];
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initNotificationMessageConstants()"));
	},
	
	initPlaceholderConstants : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initPlaceholderConstants()"));
		var keys = Object.keys(PlaceholderConstants);
		for(var i=0;i<keys.length;i++){
			PlaceholderConstants[keys[i]] = this.i18n[PlaceholderConstants[keys[i]]];
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initPlaceholderConstants()"));
	},
	
	initLabelConstants : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initLabelConstants()"));
		var keys = Object.keys(LabelConstants);
		for(var i=0;i<keys.length;i++){
			LabelConstants[keys[i]] = this.i18n[LabelConstants[keys[i]]];
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initLabelConstants()"));
	},
	
	initHeaderConstants : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initHeaderConstants()"));
		var keys = Object.keys(HeaderConstants);
		for(var i=0;i<keys.length;i++){
			HeaderConstants[keys[i]] = this.i18n[HeaderConstants[keys[i]]];
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initHeaderConstants()"));
	},
	
	initTabConstants : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initTabConstants()"));
		var keys = Object.keys(TAB_CONSTANTS);
		for(var i=0;i<keys.length;i++){
			if(this.i18n[TAB_CONSTANTS[keys[i]]]){
				TAB_CONSTANTS[keys[i]] = this.i18n[TAB_CONSTANTS[keys[i]]];
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initTabConstants()"));
	},
	
	initFieldConstants : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initFieldConstants()"));
		var keys = Object.keys(FIELD_CONSTANTS);
		for(var i=0;i<keys.length;i++){
			if(this.i18n[FIELD_CONSTANTS[keys[i]]]){
				FIELD_CONSTANTS[keys[i]] = this.i18n[FIELD_CONSTANTS[keys[i]]];
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initFieldConstants()"));
	},
	
	initValidationErrorConstants : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initValidationErrorConstants()"));
		var keys = Object.keys(VALIDATION_ERR_MSG_CONSTANTS);
		for(var i=0;i<keys.length;i++){
			VALIDATION_ERR_MSG_CONSTANTS[keys[i]] = this.i18n[VALIDATION_ERR_MSG_CONSTANTS[keys[i]]];
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initValidationErrorConstants()"));
	},
	
	initCustomizeLandingPageConstants : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initCustomizeLandingPageConstants()"));
		var keys = Object.keys(CustomLandingPageOptions);
		for(var i=0;i<keys.length;i++){
			CustomLandingPageOptions[keys[i]] = this.i18n[CustomLandingPageOptions[keys[i]]];
		}
		this.setCustomLandingPageOptions();
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initCustomizeLandingPageConstants()"));
	},
	
	initMessageConstants : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initMessageConstants()"));
		var keys = Object.keys(MessageConstants);
		for(var i=0;i<keys.length;i++){
			MessageConstants[keys[i]] = this.i18n[MessageConstants[keys[i]]];
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initMessageConstants()"));
	},
	
	initColorConstants : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initColorConstants()"));
		var keys = Object.keys(COLOR_CONSTANTS);
		for(var i=0;i<keys.length;i++){
			COLOR_CONSTANTS[keys[i]] = this.i18n[COLOR_CONSTANTS[keys[i]]];
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initColorConstants()"));
	},
	
	initBadgeConstants : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initBadgeConstants()"));
		var keys = Object.keys(PROCESS_CB_CONSTANTS);
		for(var i=0;i<keys.length;i++){
			if(this.i18n[PROCESS_CB_CONSTANTS[keys[i]]]){
				PROCESS_CB_CONSTANTS[keys[i]] = this.i18n[PROCESS_CB_CONSTANTS[keys[i]]];
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initBadgeConstants()"));
	},
	
	getCustomLandingPageOptions : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCustomLandingPageOptions()"));
		if(this.customLandingPageOptions.length <1){
			this.setCustomLandingPageOptions();
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getCustomLandingPageOptions()").replace("{1}",JSON.stringify(this.customLandingPageOptions)));
		return this.customLandingPageOptions;
	},
	
	setCustomLandingPageOptions : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setCustomLandingPageOptions()"));
		this.customLandingPageOptions = [ 
		                		    {
		                				id : 1,
		                				label : CustomLandingPageOptions.HOME_LABEL,
		                				status:'enabled',
		                				url : '/'
		                			}, {
		                				id : 2,
		                				label : CustomLandingPageOptions.ANALYTICS_LABEL,
		                				status:'enabled',
		                				url : '/analytics/'
		                			} ,
		                			 {
		                				id : 3,
		                				label : CustomLandingPageOptions.MYINBOX_LABEL,
		                				status:'enabled',
		                				url : '/inbox/defaultInbox/My%20Inbox/'
		                			},
		                			{
		                				id : 4,
		                				label : CustomLandingPageOptions.PROCESS_LABEL,
		                				status:'disabled',
		                				url : '/processes/'
		                			}];
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setCustomLandingPageOptions()"));
	},
	
	getFilteredNames : function(userIds, userNames){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getFilteredNames()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "userIds").replace("{1}",JSON.stringify(userIds)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "userNames").replace("{1}",JSON.stringify(userNames)));
		var userNamesCSV = "";
		if( Object.prototype.toString.call( userNames ) === '[object Array]' ) {
			if( !(Object.prototype.toString.call( userIds ) === '[object Array]') ) {
				userIds = userIds.split(',');
			}
			for(var i=0; i<userNames.length; i++){
				if(this.utilService.isEmpty(userNames[i])){
					userNamesCSV += userIds[i] + ", ";
				} else {
					userNamesCSV += userNames[i] + ", ";
				}
			}
			userNamesCSV = userNamesCSV.substring(0, userNamesCSV.length - 2);
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","initOrSetLocalPreferenceByName()").replace("{1}",JSON.stringify(userNamesCSV)));
			return userNamesCSV;
		}else{
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","initOrSetLocalPreferenceByName()").replace("{1}",JSON.stringify(userNames)));
			return userNames;
		}
	},
	
	treeGridNameFilter : function(tasks){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","treeGridNameFilter()"));
		if(this.getUseUserDisplayName() == true){
			for(var task in tasks){
				if(tasks.hasOwnProperty(task)){
					if(!this.utilService.isEmpty(tasks[task]['createdByDisplay'])){
						tasks[task]['createdBy'] = tasks[task]['createdByDisplay'];
					}
					if(tasks[task]['lastModifiedBy'] && !this.utilService.isEmpty(tasks[task]['lastModifiedByDisplay'])){
						tasks[task]['lastModifiedBy'] = tasks[task]['lastModifiedByDisplay'];
					}
					if(tasks[task]['lastAcceptedBy'] && !this.utilService.isEmpty(tasks[task]['lastAcceptedByDisplay'])){
						tasks[task]['lastAcceptedBy'] = tasks[task]['lastAcceptedByDisplay'];
					}
					if(tasks[task]['assignedToList'] && !this.utilService.isEmpty(tasks[task]['assignedToDisplayList'])){
						tasks[task]['assignedToList'] = this.getFilteredNames(tasks[task]['assignedToList'], tasks[task]['assignedToDisplayList']);
					}
					if(tasks[task]['acceptedByList'] && !this.utilService.isEmpty(tasks[task]['acceptedByDisplayList'])){
						tasks[task]['acceptedByList'] = this.getFilteredNames(tasks[task]['acceptedByList'], tasks[task]['acceptedByDisplayList']);
					}
					if(tasks[task]['delegatedToList'] && !this.utilService.isEmpty(tasks[task]['delegatedToDisplayList'])){
						tasks[task]['delegatedToList'] = this.getFilteredNames(tasks[task]['delegatedToList'], tasks[task]['delegatedToDisplayList']);
					}
					if(tasks[task]['delegatedFromList'] && !this.utilService.isEmpty(tasks[task]['delegatedFromDisplayList'])){
						tasks[task]['delegatedFromList'] = this.getFilteredNames(tasks[task]['delegatedFromList'], tasks[task]['delegatedFromDisplayList']);
					}
				}
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","treeGridNameFilter()").replace("{1}",JSON.stringify(tasks)));
		return tasks;
	},
	
	getUseUserDisplayName: function(value){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getUseUserDisplayName()"));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getUseUserDisplayName()").replace("{1}",JSON.stringify(this.useUserDisplayName)));
		return this.useUserDisplayName;
	},
	
	setUseUserDisplayName: function(value){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setUseUserDisplayName()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "value").replace("{1}",JSON.stringify(value)));
		this.useUserDisplayName = value;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setUseUserDisplayName()"));
	},
	
	/**
	 * Returns the log level if preferences is loaded else returns default level ERROR.
	 */
	getLogLevel : function(){ 
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getLogLevel()"));
		var loglevel = this.getUserPreferenceByName(PREFERENCE_CONSTANTS.LOG_LEVEL);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getLogLevel()").replace("{1}",JSON.stringify(loglevel ? loglevel : LOG_CONSTANTS.DEFAULT)));
		return loglevel ? loglevel : LOG_CONSTANTS.DEFAULT;
	},
	
	showTooltip : function(message){
		return TooltipConstants[message];
	},
	
	getAttachmentIconClass : function(filename,source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getAttachmentIconClass"));
		var splittedFilename = filename.split(".");
		var extension = splittedFilename[splittedFilename.length-1];
		this.logger.debug("splittedFilename="+splittedFilename+", extension="+extension);
		var attachmentIcon = "bc-img-";

		if(FileExtensionConstant.AUDIO.indexOf(extension) > -1){
			attachmentIcon =  attachmentIcon.concat(AttachmentImageConstant.AUDIO);
		}else if(FileExtensionConstant.VIDEO.indexOf(extension) > -1){
			attachmentIcon =  attachmentIcon.concat(AttachmentImageConstant.VIDEO);
		}else if(FileExtensionConstant.CODE.indexOf(extension) > -1){
			attachmentIcon =  attachmentIcon.concat(AttachmentImageConstant.CODE);
		}else if(FileExtensionConstant.IMAGE.indexOf(extension) > -1){
			attachmentIcon =  attachmentIcon.concat(AttachmentImageConstant.IMAGE);
		}else if(FileExtensionConstant.PDF.indexOf(extension) > -1){
			attachmentIcon =  attachmentIcon.concat(AttachmentImageConstant.PDF);
		}else if(FileExtensionConstant.ZIP.indexOf(extension) > -1){
			attachmentIcon =  attachmentIcon.concat(AttachmentImageConstant.ZIP);
		}else if(FileExtensionConstant.TEXT.indexOf(extension) > -1){
			attachmentIcon =  attachmentIcon.concat(AttachmentImageConstant.TEXT);
		}else if(FileExtensionConstant.WORD.indexOf(extension) > -1){
			attachmentIcon =  attachmentIcon.concat(AttachmentImageConstant.WORD);
		}else if(FileExtensionConstant.EXCEL.indexOf(extension) > -1){
			attachmentIcon =  attachmentIcon.concat(AttachmentImageConstant.EXCEL);
		}else if(FileExtensionConstant.PPT.indexOf(extension) > -1){
			attachmentIcon =  attachmentIcon.concat(AttachmentImageConstant.PPT);
		}else{
			attachmentIcon =  attachmentIcon.concat(AttachmentImageConstant.GENERIC);
		}
		
		if(source == SourceConstants.ATTACHMENT_ACTIVITY_PANEL){
			attachmentIcon = attachmentIcon.concat("-blue");
		}
		this.logger.debug("Attachment Icon="+attachmentIcon);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getAttachmentIconClass"));
		return attachmentIcon;
	},
	
	getTEName : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTEName"));
		var TEName = this.getUserPreferenceByName(PREFERENCE_CONSTANTS.TASK_ENGINE_URL);
		this.logger.debug("TEName="+TEName);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTEName"));
		return TEName;
	},
	
	checkIsPreferencesAvailable : function(preferenceNameList){
		if(this.utilService.getType(preferenceNameList) == this.utilService.DATATYPE_CONSTANTS.ARRAY){
			for(var i=0;i<preferenceNameList.length;i++){
				if(this.utilService.isEmpty(this.getUserPreferenceByName(preferenceNameList[i]))){
					return false;
				}
			}
		}else{
			return false;
		}
		return true;
	},
	
	getPriorityLocalizedString : function(priority){
		if(typeof priority === "number")
			priority = priority.toString();
		if(!this.utilService.isEmpty(priority)){
			if(priority.toLowerCase().indexOf(PriorityConstants.NONE) > -1 || priority.toLowerCase().indexOf(PriorityConstants.NONE_INT) > -1){
				return this.i18n.SBPCORI0385;
			}else if(priority.toLowerCase().indexOf(PriorityConstants.CRITICAL) > -1 || priority.toLowerCase().indexOf(PriorityConstants.CRITICAL_INT) > -1){
				return this.i18n.SBPCORI0409;
			}else if(priority.toLowerCase().indexOf(PriorityConstants.HIGH) > -1 || priority.toLowerCase().indexOf(PriorityConstants.HIGH_INT) > -1){
				return this.i18n.SBPCORI0410;
			}else if(priority.toLowerCase().indexOf(PriorityConstants.MEDIUM) > -1 || priority.toLowerCase().indexOf(PriorityConstants.MEDIUM_INT) > -1){
				return this.i18n.SBPCORI0411;
			}else if(priority.toLowerCase().indexOf(PriorityConstants.LOW) > -1 || priority.toLowerCase().indexOf(PriorityConstants.LOW_INT) > -1){
				return this.i18n.SBPCORI0412;
			}
		}
		return this.i18n.SBPCORI0385;
	},
	
	getStatusLocalizedString : function(status){
		if(!this.utilService.isEmpty(status)){
			if(status.toLowerCase().indexOf(TASK_STATUS_CONSTANTS.ACTIVE) > -1){
				return this.i18n.SBPCORI0366;
			}else if(status.toLowerCase().indexOf(TASK_STATUS_CONSTANTS.CANCELLED) > -1){
				return this.i18n.SBPCORI0367;
			}else if(status.toLowerCase().indexOf(TASK_STATUS_CONSTANTS.OTHERS) > -1){
				return this.i18n.SBPCORI0817;
			}else if(status.toLowerCase().indexOf(TASK_STATUS_CONSTANTS.COMPLETED) > -1){
				return this.i18n.SBPCORI0368;
			}else if(status.toLowerCase().indexOf(TASK_STATUS_CONSTANTS.ALL) > -1){
				return this.i18n.SBPCORI0006;
			}else if(status.toLowerCase().indexOf(TASK_STATUS_CONSTANTS.ERROR) > -1){
				return this.i18n.SBPCORI0369;
			}else if(status.toLowerCase().indexOf(TASK_STATUS_CONSTANTS.EXPIRED) > -1){
				return this.i18n.SBPCORI0370;
			}else if(status.toLowerCase().indexOf(TASK_STATUS_CONSTANTS.SUSPENDED) > -1){
				return this.i18n.SBPCORI0371;
			}else if(status.toLowerCase().indexOf(TASK_STATUS_CONSTANTS.SCHEDULED) > -1){
				return this.i18n.SBPCORI0644;
			}else{ // if the status is not present in the constant return the non localized string.
				return status;
			}
		}
		return status;
	},
	
	getProcessStatusLocalizedString : function(status){
		if(!this.utilService.isEmpty(status)){
			if(status.toLowerCase().indexOf(PROCESS_STATUS_CONSTANTS_EN.FAILED) > -1){
				return this.i18n.SBPCORI0125;
			}else if(status.toLowerCase().indexOf(PROCESS_STATUS_CONSTANTS_EN.COMPLETED) > -1){
				return this.i18n.SBPCORI0368;
			}else if(status.toLowerCase().indexOf(PROCESS_STATUS_CONSTANTS_EN.RUNNING) > -1){
				return this.i18n.SBPCORI1150;
			}else if(status.toLowerCase().indexOf(PROCESS_STATUS_CONSTANTS_EN.OTHERS) > -1){
				return this.i18n.SBPCORI0817;
			}	
		}else{
			return status;
		}
		return status;
	},
	
	//gets the custom bc logo
	getCustomLogo: function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCustomLogo()"));
		var _this = this;
		_this.customLogo =true;
		this.restClient.invoke(REST_URLS.GET_LOGO, function(response) {
					_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.GET_LOGO.url).replace("{1}", JSON.stringify(response)));
					if(response){
						var orgImage = new Image();
						orgImage.src= response.logoImage;
						_this.logger.debug("before orgImage.height : "+orgImage.height);
						_this.logger.debug("before orgImage.width : "+orgImage.width);
						orgImage.addEventListener('load', function(){
							_this.logger.debug("Img loaded");
							var canvas = document.createElement('canvas'),
					        ctx = canvas.getContext('2d');
						    // set its dimension to target size
						    var aspectRatio = orgImage.height/orgImage.width;
						    _this.logger.debug("orgImage.height : "+orgImage.height);
						    _this.logger.debug("orgImage.width : "+orgImage.width);
						    _this.logger.debug("aspectRatio : "+aspectRatio);
						    canvas.height = parseInt(NUMERIC_CONSTANT.LOGO_HEIGHT_PIXELS);
						    canvas.width = canvas.height/aspectRatio;
						    _this.logger.debug("canvas.height : "+canvas.height);
						    _this.logger.debug("canvas.width : "+canvas.width);
						    
						    // draw source image into the off-screen canvas:
						    ctx.drawImage(orgImage, 0, 0, canvas.width, canvas.height);
						    // encode image to data-uri with base64 version of compressed image
						    var imageData = canvas.toDataURL();
						    _this.customLogo =true;
						    _this.setCustomLogoImage(imageData);
						});
					}
					else if(!response.logoImage)
						{
						_this.customLogo =false;
						}
				},
				function(response, status, headers, config, $scope) {
					_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.GET_LOGO.url).replace("{1}", JSON.stringify(response)));
					_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.ALL_USER_PREFERENCES.url,"source":"SharedService"});
				});
	},
	
	setCustomLogoImage : function(imageData){
		this.customLogoImage = imageData;
	},
	
	getCustomLogoImage : function(){
		if(angular.equals(this.customLogoImage,new Object())){
			return;
		} else {
			return this.customLogoImage;
		}
	},
	
	getInboxSortingCache : function(inboxId){
		return this.inboxSortingCache[inboxId];
	},
	
	setInboxSortingCache : function(inboxId, field, sortAsc){
		var tempObj = {
				"field" : field,
				"sortAsc" : sortAsc
		}
		this.inboxSortingCache[inboxId] = tempObj;
	},
	
	updateInboxSortingCache : function(inboxId, columnList, businessDataColumnList){
		var cacheObj = this.inboxSortingCache[inboxId];
		if(cacheObj){
			var field = cacheObj.field;
			if(!columnList.indexOf(field) || !businessDataColumnList.indexOf(field))
				delete this.inboxSortingCache[inboxId];
		}
	},
	
	/**
	 * Loads the header styles once if not available
	 */
	getHeaderStyles : function(){
		if(!this.utilService.isEmpty(this.getUserPreferenceByName('customizations'))){
			return this.getUserPreferenceByName('customizations'); 
		} 
		return;
	},
	
	getHeaderTitle : function(){
		if(!this.utilService.isEmpty(this.getCustomUserPreference('customHeaderTitle'))){
			return this.getCustomUserPreference('customHeaderTitle');
		}
		return;
	},
	
	/**
	 * Load navigation header dependencies
	 */
	loadHeader : function(){
		var prefList = new Array();
		prefList.push({"preferenceName":"customizations","preferenceType":PREFERENCE_CONSTANTS.SBP_COMMON_PREFERENCES});
		prefList.push({"preferenceName":"customHeaderTitle","preferenceType":PREFERENCE_CONSTANTS.SBP_COMMON_PREFERENCES});
		this.loadGadgetUserPreferences(prefList,null);
		this.getCustomLogo();
	},

	/**
	 * Gets the text direction of the document
	 */
	getTextDirection : function(){
		var textDirection = angular.element('body').css('direction');
		return this.utilService.isEmpty(textDirection)?BC_CONSTANTS.DIRECTION.LTR:textDirection;
	},
	
	/**
	 * Checks if browser is Microsoft Internet Explorer v11
	 */
	isIE11 : function(){
		return !!window.MSInputMethodContext && !!document.documentMode;
	}
});


(function(){
	
	var SharedServiceProvider = Classes.extend({
		
		instance : new SharedService(),
		
		/**
		 * Initialize 
		 * 
		 * @return SharedService Instance
		 */
		$get : ['RestServiceProvider','EventBus','$rootScope','UtilService','$location','LocalizationService','$log', 'RootService','PartialsLoaderService', function(restClient,eventBus,rootScope,UtilService,$location,LocalizationService,$log,rootService,PartialsLoaderService) {
			this.instance.restClient = restClient;
			this.instance.eventBus = eventBus;
			this.instance.rootScope=rootScope;
			this.instance.utilService = UtilService;
			this.instance.$location = $location;
			this.instance.LocalizationService = LocalizationService;
			this.instance.$log = $log;
			this.instance.rootService = rootService;
			this.instance.partialsLoaderService = PartialsLoaderService;
			this.instance.logger = this.instance.$log.getInstance("SharedService", LOG_CONSTANTS.DEFAULT); // set ERROR as default. overridden by user preference once its initialized.
			var localInstance = this.instance;
			LocalizationService.initLocalizedResources().then(function(){
				var dictionaryLocal = localInstance.LocalizationService.dictionary;
				localInstance.initLocalizedDictionary(dictionaryLocal);
				Object
						.defineProperty(
								localInstance,
								"tlmColumnsHeaders",
								{
									value : {
										"LAST ACCEPTED BY" : dictionaryLocal.SBPCORI1070,
										"ASSIGNED TO" : dictionaryLocal.SBPCORI1071,
										"COLLABORATION TASK" : dictionaryLocal.SBPCORI1072,
										"CREATED BY" : dictionaryLocal.SBPCORI1073,
										"CREATED DATE" : dictionaryLocal.SBPCORI1074,
										"CUSTOM ID" : dictionaryLocal.SBPCORI1075,
										"DESCRIPTION" : dictionaryLocal.SBPCORI1076,
										"EXPIRATION DATE" : dictionaryLocal.SBPCORI1077,
										"MODIFIED BY" : dictionaryLocal.SBPCORI1078,
										"LAST MODIFIED DATE" : dictionaryLocal.SBPCORI1079,
										"PARENT TASK ID" : dictionaryLocal.SBPCORI1080,
										"PRIORITY" : dictionaryLocal.SBPCORI1081,
										"TASK NAME" : dictionaryLocal.SBPCORI1082,
										"STATUS" : dictionaryLocal.SBPCORI1083,
										"TASK ID" : dictionaryLocal.SBPCORI1084,
										"TASK TYPE" : dictionaryLocal.SBPCORI1085,
										"TASK TYPE NAME" : dictionaryLocal.SBPCORI1086,
										"VERSION" : dictionaryLocal.SBPCORI1087,
										"DELEGATION TO" : dictionaryLocal.SBPCORI1088,
										"DELEGATION FROM" : dictionaryLocal.SBPCORI1089,
										"IS MANDATORY" : dictionaryLocal.SBPCORI1090,
										"TASK SCHEDULE DATE" : dictionaryLocal.SBPCORI1091
									},
									writable : false
								});
				Object
						.defineProperty(
								localInstance,
								"plmDefaultColumnsHeaders",
								{
									value : {
										"STATUS" : dictionaryLocal.SBPCORI1092,
										"CUSTOM ID" : dictionaryLocal.SBPCORI1093,
										"CUSTOM ID PROCESS" : dictionaryLocal.SBPCORI1094,
										"PROCESS MODEL TYPE" : dictionaryLocal.SBPCORI1095,
										"MODEL TYPE" : dictionaryLocal.SBPCORI1096,
										"MODEL VERSION" : dictionaryLocal.SBPCORI1097,
										"PROCESS NAME" : dictionaryLocal.SBPCORI1098,
										"INSTANCE ID" : dictionaryLocal.SBPCORI1099,
										"INSTANCE ITERATION" : dictionaryLocal.SBPCORI1100,
										"DURATION" : dictionaryLocal.SBPCORI1101,
										"DEPLOY VERSION" : dictionaryLocal.SBPCORI1102
									},
									writable : false
								});
		Object.freeze(localInstance.tlmColumnsList);
		Object.freeze(localInstance.plmDefaultColumns);
			});
			// Read only properties
			Object.defineProperty(this.instance,"tlmDefaultColumns",{value : ['TASK ID','STATUS','TASK NAME','CUSTOM ID','CREATED BY', 'ASSIGNED TO' ],writable : false});
			Object.defineProperty(this.instance,"tlmColumnsList",{value :['LAST ACCEPTED BY','ASSIGNED TO','COLLABORATION TASK','CREATED BY','CREATED DATE','CUSTOM ID','DESCRIPTION','EXPIRATION DATE',
			                      'MODIFIED BY','LAST MODIFIED DATE','PARENT TASK ID','PRIORITY','TASK NAME','STATUS','TASK ID','TASK TYPE','TASK TYPE NAME','VERSION','DELEGATION TO','DELEGATION FROM',
			                      'IS MANDATORY','TASK SCHEDULE DATE'],writable : false});
			Object.defineProperty(this.instance,"plmDefaultColumns",{value:['STATUS','CUSTOM ID PROCESS', 'MODEL TYPE','MODEL VERSION','PROCESS NAME','INSTANCE ID',
			                       'INSTANCE ITERATION','DURATION','DEPLOY VERSION'],writable :false})
			
			Object.defineProperty(this.instance,"calendarTaskSearchQueryTemplate",{value:{"pageSize":500,"pageNum":1,"pageCountReq":"true","searchInbox":false,"includeBusinessData":true,
									"savedSearchID":"","filterField":"taskScheduleDate","isBusinessData":false,"businessDataField":"",
									"searchTerms":[{"termName":"taskTypeID","operator":"=","termValue":""}]},writable:false});
			Object.freeze(this.instance.calendarTaskSearchQueryTemplate);
			Object.freeze(this.instance.tlmDefaultColumns);
			Object.freeze(this.instance.tlmColumnsList);
			Object.freeze(this.instance.plmDefaultColumns);
			return this.instance;
		} ]
	});
	
	angular.module('SBPM.SharedService', []).provider('SharedService',
			SharedServiceProvider);
})();