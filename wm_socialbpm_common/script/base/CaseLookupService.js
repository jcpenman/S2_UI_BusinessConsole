//Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

/**
 * Case lookup service for lookup of case users, teams, groups, roles etc.
 */
var CaseLookupService = Classes.extend({
	
	TEMPLATE_URL : "/socialBPMCommon/pages/base/CaseLookup.xhtml",
	
	searchAlphabets : UIConstants.SEARCH_ALPHABETS,
	
	lookupText : "",
	
	callback : null,
	
	callbackPayload : new Object(),
	
	targetField : null,
	
	targetFieldName : null,
	
	targetScope : null,
	
	//holds all contacts
	contacts : new Array(),
	
	contactType : "",
	
	fieldId : "",
	
	metaId : "",
	
	caseLookupEntries : null,

	lookupColumnList : new Array(),
	
	caseLookupModalInstance : new Object(),
	
	showLoader : false,
	
	pageNumber : 1,

	filterText : "",
	
	/**
	 * Launches the lookup modal
	 * @param type - USER, ACCOUNT etc.
	 * @param fieldId - to be used to get the meta information
	 * @param scope - target scope to be used for updating field
	 * @param callbackField - object name 
	 * @param callbackFieldName - field name to update
	 * @param metaId - optional id to store the meta information, to be used when multiple lookup fields are present
	 */
	launchLookupModal : function(type, fieldId, scope, callbackField, callbackFieldName, metaId){
		this.contactType = type;
		this.fieldId = fieldId;
		this.targetScope = scope;
		this.targetField = callbackField;
		this.targetFieldName = callbackFieldName;
		this.metaId = metaId;
		var searchValue = this.extractSearchValue(this.targetScope, this.targetField, this.targetFieldName);
		//initialize
		this.doLookup(searchValue,"");
		this.caseLookupModalInstance = this.$uibModal.open({
            scope: scope,
            templateUrl: this.TEMPLATE_URL,
            backdrop: 'static',
            size: 'lg',
        	windowClass:'case-lookup-modal'
         });
	},
	
	/**
	 * Launches the lookup modal with callback
	 * @param type - USER, ACCOUNT etc.
	 * @param scope
	 * @param fieldId - for getting meta information
	 * @callback - callback function
	 */
	launchLookupModalWithCallback : function(type, fieldId, scope, callback){
		this.contactType = type;
		this.fieldId = fieldId;
		this.targetScope = scope;
		this.callback = callback;
		this.caseLookupModalInstance = this.$uibModal.open({
            scope: scope,
            templateUrl: this.TEMPLATE_URL,
            backdrop: 'static',
            size: 'lg',
            windowClass:'case-lookup-modal'
         });
	},
	
	/**
	 * Closes the lookup modal
	 */
	closeLookupModal : function(){
		if(this.caseLookupModalInstance){
			this.caseLookupModalInstance.close();
		}
		//reset some stuff
		this.callback = null;
		this.callbackPayload = null;
		this.lookupText = "";
		this.targetField = null;
		this.targetFieldName = null;
		this.targetScope = null;
		this.fieldId = "";
		this.metaId = "";
		this.contacts = new Array();
		this.lookupColumnList = new Array();
		this.pageNumber = 1;
		this.filterText = "";
	},
	
	/**
	 * Apply callback
	 * @param payload
	 */
	applyLookupCallback : function(payload){
		if(this.targetField && this.targetScope){//use target if defined
			if(this.targetField.indexOf(",")>0){
				//targetField is an object
				//supporting for multiple level object only
				var targetKeys = this.targetField.split(',');
				var target = 'this.targetScope';
				for(var i=0;i<targetKeys.length-1;i++){
					target += '["'+targetKeys[i]+'"]';
				}
				var oValue = eval(target);
				Object.assign(oValue,payload);
			} else {
				if(this.utilService.isEmpty(this.targetScope[this.targetField])){
					this.targetScope[this.targetField] = new Object();
				}
				Object.assign(this.targetScope[this.targetField] , payload);
			}
		} else if(this.callback){//else, use callback
			this.callback(payload, this.callbackPayload);
		}
	},
	
	/**
	 * Select contact
	 * @param contact
	 * @param type
	 */
	selectContact : function(contact,type){
		var lookupPayload = new Object();
		switch(type){
		case "USER": //implemented for user only, for now
			var username = this.targetFieldName?this.targetFieldName:"username";
			lookupPayload[username] = contact.first_name + " " + contact.last_name;
			var metaId = this.utilService.isEmpty(this.metaId)?"id":this.metaId;
			lookupPayload[metaId] = contact.id;
			break;
		default:
			var name = this.targetFieldName?this.targetFieldName:"name";
			var metaId = this.utilService.isEmpty(this.metaId)?"id":this.metaId;
			lookupPayload[name] = contact.name;
			lookupPayload[metaId] = contact.id;
		}
		
		//call the callback
		this.applyLookupCallback(lookupPayload);
	},
	
	/**
	 * Performs lookup of by object(users, teams, account, custom etc.)
	 * @param filterText	, input text to search with
	 * @param pageNumber
	 * 
	 */
	doLookup : function(filterText, filterType){
		if(!this.utilService.isEmpty(filterText)){
			this.filterText = filterText;
		}
		var caseLookupData = new Object();
		caseLookupData["lookupObjectId"] = this.contactType;
		caseLookupData["filterType"] = filterType;
		//using default pagination params
		caseLookupData["pageNumber"] = this.pageNumber;
		caseLookupData["pageSize"] = PAGE_CONSTANTS.DEFAULT_PAGE_SIZE;
		caseLookupData["totalRecordCount"] = true;
		switch(this.contactType){
		case "USER"://implemented for user only for now
			if(filterText == 'ALL'){
				caseLookupData["filter"] = '';	
			} else {
				var splitedFilterValuesBySpace = filterText.trim().split(" ");
				var firstValue = splitedFilterValuesBySpace[0];
				caseLookupData["filter"] = firstValue;
	        }
			caseLookupData["fieldList"] = "id,record_locator,first_name,last_name,email";
			
			//update lookup column headers
			this.lookupColumnList = new Array();
			this.lookupColumnList.push("first_name");
			this.lookupColumnList.push("last_name");
			this.lookupColumnList.push("email");
			break;
		default:
			var fieldInfo = this.caseService.getFieldMetaDataForFieldType(this.fieldId);
			var uri = !this.utilService.isEmpty(fieldInfo) && fieldInfo["lookUpObjectId"]?fieldInfo["lookUpObjectId"]["uri"]:"";
			if(!this.utilService.isEmpty(uri)){
				if(filterText == 'ALL'){
					caseLookupData["filter"] = '';	
				} else if(filterText){
					caseLookupData["filter"] = CASE_LOOKUP_FILTER_CONSTANT.CUSTOM_LOOKUP_FILTER_CONST1+filterText+ 
						CASE_LOOKUP_FILTER_CONSTANT.CUSTOM_LOOKUP_FILTER_CONST2+filterText+ CASE_LOOKUP_FILTER_CONSTANT.CUSTOM_LOOKUP_FILTER_CONST3;
				}
				var urlText = uri;
				var splitVal = urlText.split("fieldList=");
				var fields = splitVal[1].split("&");
				caseLookupData["fieldList"] = fields[0];
				this.lookupColumnList = new Array();
				this.lookupColumnList = fields[0].split(",");
			}
		}
		this.showLoader = true;
		var _this = this;
		this.restClient.invoke(REST_URLS.CASE_LOOKUP_FIELD, function(response, status, headers, config, scope) {
			_this.showLoader = false;
			var caseLookupEntries = new Array();
			if(response && response.caseLookupEntries && _this.utilService.getType(response.caseLookupEntries) == "OBJECT"){
				caseLookupEntries.push(response.caseLookupEntries);
			}else if(response && response.caseLookupEntries){
				caseLookupEntries = response.caseLookupEntries;
			}
			//update lookup entries
			_this.caseLookupEntries = caseLookupEntries;
			
			var contacts = new Array();
			for(var i=0;i<caseLookupEntries.length;i++){
				var addtionalProp = caseLookupEntries[i].additionalProperties;
				for(var key in addtionalProp){
					if(addtionalProp[key] && _this.utilService.getType(addtionalProp[key]) == "OBJECT"){
						addtionalProp[key] = addtionalProp[key].displayValue;
					}
				}
				contacts.push(addtionalProp);
			}
			//update contacts
			_this.contacts = contacts;
															
		}, function(response, status, headers, config, scope) {
			_this.showLoader = false;
			_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":REST_URLS.CASE_ACTIONS_POST + REST_URLS.CASE_LOOKUP_FIELD.url,"source":'CaseLookupService'});
		}, "", caseLookupData, "", "");
		
	},
	
	doLookupPrev : function(){
		if(this.pageNumber>1){
			this.pageNumber--;
			this.doLookup(this.filterText);
		}
		
	},
	
	doLookupNext : function(){
		if(this.contacts && this.contacts.length>=parseInt(this.pageSize)){
			this.pageNumber++;
			this.doLookup(this.filterText);
		}
	},
	
	/**
	 * internal use
	 */
	extractSearchValue : function(scope,fieldObjectValue,fieldName){
		if(fieldObjectValue && scope){//use target if defined
			if(fieldObjectValue.indexOf(",")>0){
				//targetField is an object
				//supporting for multiple level object only
				var targetKeys = fieldObjectValue.split(',');
				var target = scope;
				for(var i=0;i<targetKeys.length-1;i++){
					target = target[targetKeys[i]];
				}
				return this.utilService.isEmpty(target[fieldName])?'':target[fieldName];
			} else {
				if(scope[fieldObjectValue] && scope[fieldObjectValue][fieldName]){
					return scope[fieldObjectValue][fieldName];
				}
				return '';
			}
		}
	},
});

/**
* Case Lookup Service Provider
* 
*/

(function() {

	var CaseLookupServiceProvider = Classes.extend({

		instance : new CaseLookupService(),
		
	/**
   	 * Initialize and configure Gadget Service
   	 * @return GadgetService
    	*/ 
		$get : ['RestServiceProvider','EventBus','UtilService','SharedService','CaseService','$log','$uibModal',function(restClient,eventBus,utilService,sharedService,caseService,$log,$uibModal) {
			this.instance.restClient = restClient;
			this.instance.eventBus = eventBus;
			this.instance.utilService = utilService;
			this.instance.sharedService = sharedService;
			this.instance.caseService = caseService;
			this.instance.$log = $log;
			this.instance.$uibModal = $uibModal;
			this.instance.logger = this.instance.$log.getInstance("CaseLookupService", this.instance.sharedService.getLogLevel()); 
			return this.instance;
		} ]
	});

	angular.module('BC.CaseLookupService', []).provider('CaseLookupService',
			CaseLookupServiceProvider);
}());
