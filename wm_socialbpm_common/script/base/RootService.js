// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var RootService = Classes.extend({

	userPreferences : new Object(),
	
	currentUser : new Object(),
	
	profilePicMap : new Array(),
	
	currentTimeMills : new Date(),
	
	includeFilesStatus : new Object(),
	
	loadUserPreferences : function(userPreferencesObject) {
		
		if (this.userPreferences == null) {
			this.userPreferences = new Object();
		}
		for ( var preferenceName in userPreferencesObject) {
			if (userPreferencesObject.hasOwnProperty(preferenceName)) {
				var preference = userPreferencesObject[preferenceName];
				this.userPreferences[preferenceName] = preference;
			}
		}
		this.rootScope.userPreferences=this.userPreferences;
	},
	
	loadUserPreferences : function(userPreferencesObject) {
		
		if (this.userPreferences == null) {
			this.userPreferences = new Object();
		}
		for ( var preferenceName in userPreferencesObject) {
			if (userPreferencesObject.hasOwnProperty(preferenceName)) {
				var preference = userPreferencesObject[preferenceName];
				this.userPreferences[preferenceName] = preference;
			}
		}
		this.rootScope.userPreferences=this.userPreferences;
	},
	/**
	 * getPreferenceByPreferenceName(preferenceName) Provides preference object
	 * for provided preference name
	 */
	getAllUserPreferences : function() {
		return this.userPreferences;
	},
	/**
	 * getPreferenceByPreferenceName(preferenceName) Provides preference object
	 * for provided preference name
	 */
	getUserPreference : function(preferenceName) {
		for ( var i in this.userPreferences) {
			
			if (this.userPreferences.hasOwnProperty(i) && i == preferenceName) {
				return this.userPreferences[i];
			}
		}
	},
	/**
	 *updateUserPreference Updates preference object
	 * for provided preference name
	 */
	updateUserPreference : function(preferenceName,preferenceValue,isNotify,message) {
		var _isNotify = isNotify;
		var _this = this;
		var userPreferencesInput = [];
		userPreferencesInput.push({"preferenceName" : preferenceName,"preferenceValue":preferenceValue} );
		var postJSON ="{\"userPreferenceInput\":"+JSON.stringify(userPreferencesInput)+"}";
		this.userPreferences[preferenceName]=preferenceValue;
		this.rootScope.userPreferences=this.userPreferences;
		this.restClient.invoke(REST_URLS.POST_USER_PREFERENCES,function(response,status,headers){
			if(_isNotify == true){
				if(message == undefined){
					message = MessageConstants.USER_PREFERENCE_UPDATE_NOTIFICATION;
				}
				_this.eventBus.fireEvent(NotificationConstants.SUCCESS,message);
			}
		},function(response,status,headers){
			_this.eventBus.fireEvent(NotoficationConstants.ERROR,response);
		},PARAM_CONSTANTS.EMPTY,postJSON,this.rootScope);
	},
	
	/**
	 *updateUserPreference Updates preference object
	 * for provided preference name
	 */
	updateUserPreferences : function(preferenceList) {
		for ( var i in preferenceList) {
			if (preferenceList.hasOwnProperty(i)) {
				if (this.utilService.getType(preferenceList[i]) == this.utilService.DATATYPE_CONSTANTS.OBJECT
						&& Object.keys(preferenceList[i]).length > 1) {
					this.userPreferences[i] = preferenceList[i].value;
				}else{
					this.userPreferences[i]=preferenceList[i];
				}	
			}
		}
		
	},
	
	getConstantValue : function(source,message){
		var constantSource = eval(source);
		return this.rootScope.data = constantSource[message];
	},
	
	showTooltip : function(message){
		return this.rootScope.tooltipMessage = TooltipConstants[message];
	},
	
	setCurrentUser : function(userId){
		this.currentUser = userId;
	},
	
	getCurrentUser : function(){
		return this.currentUser;
	},
	
	getUserProfilePicURL : function(userId) {
		if (!(this.profilePicMap != null && this.profilePicMap.userId)) {
			this.profilePicMap[userId] = REST_URLS.PROFILE_PIC_GET.url + "/" + userId;
		}
		return this.profilePicMap[userId];
	},
	
	getCurrentTime : function(){
		return this.currentTimeMills;
	},
	
	generateUUID : function(){ //rfc4122 version 4 compliant 
		var d = new Date().getTime();
	    var uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
	        var r = (d + Math.random()*16)%16 | 0;
	        d = Math.floor(d/16);
	        return (c=='x' ? r : (r&0x3|0x8)).toString(16);
	    });
	    return uuid;
	},
	
	computedCount : function(count){
		var trimmedCount = 0;
		if(count <1000){
			trimmedCount = count;
		}else if(count <=1000000){
			trimmedCount = (count/1000|0) +"K";
		}else if(count > 1000000){
			trimmedCount = (count/1000000|0) +"M";
		}else{
			trimmedCount = 0;
		}
		
		return trimmedCount;
	},
	
	getIncludeFileStatus : function(source){
		return this.includeFilesStatus[source];
	},
	
	setIncludeFileStatus : function(source){
		if(this.includeFilesStatus[source] == undefined){
			this.includeFilesStatus[source] = {}
		}
		this.includeFilesStatus[source] = true;
	},
	
	getIncludeFile : function(source){
		source = source.toLowerCase();
		if(source == "tlm-search"){
			return '/socialBPM/pages/tlm/TLMSearch.xhtml';
		}else if(source == "tlm-search-filter"){
			return '/socialBPM/pages/tlm/TLMSearchFilter.xhtml';
		}else if(source == "clm-search"){
			return '/socialBPM/pages/clm/CLMSearch.xhtml';
		}else if(source == "case-view-criteria"){
			return '/socialBPM/pages/clm/caseViewCriteria.xhtml';
		}else if(source == "plm-search-field"){
			return '/socialBPM/pages/plm/PLMSearchFields.xhtml';
		}if(source == "case-task-details-summary"){
			return '/socialBPM/pages/taskdetails/caseTaskDetailsSummary.xhtml';
		}else if(source == "task-details-data-view-tab"){
			return '/socialBPM/pages/taskdetails/taskdetailsDataViewTab.xhtml';
		}else if(source == "saved-search-fields"){
			return '/socialBPM/pages/tlm/savedSearchFields.xhtml';
		}else if(source == "saved-search-fields-inbox"){
			return '/socialBPM/pages/tlm/savedSearchFieldsinbox.xhtml';
		}else if(source == "plm-search"){
			return '/socialBPM/pages/plm/PLMSearch.xhtml';
		}else if(source == "collaboration"){
			return '/socialBPMCommon/pages/base/CreateCollaboration.xhtml';
		}else if(source == "calender-filter-fields"){
			return '/socialBPMCommon/pages/calendar/CalendarSearchFields.xhtml';
		}
	},

});
/**
 * Permission Service Provider
 * 
 */

(function() {

	var RootServiceProvider = Classes.extend({

		instance : new RootService(),
		/**
		 * Initialize and configure PermissionService
		 * 
		 * @return PermissionService
		 */
		$get : ['RestServiceProvider','EventBus','$rootScope','UtilService','LocalizationService', function(restClient,eventBus,rootScope,UtilService,LocalizationService) {
			this.instance.restClient = restClient;
			this.instance.rootScope=rootScope;
			this.instance.eventBus = eventBus;
			this.instance.utilService = UtilService;
			
			this.instance.LocalizationService = LocalizationService;
			var localInstance = this.instance;
			LocalizationService.initLocalizedResources().then(function(){
				var dictionaryLocal = localInstance.LocalizationService.dictionary;
				Object
				.defineProperty(
						localInstance,
						"headerConstants",
						{
							value : [
									dictionaryLocal.SBPCORI0643,
									dictionaryLocal.SBPCORI0194,
									dictionaryLocal.SBPCORI0196,
									dictionaryLocal.SBPCORI0131,
									dictionaryLocal.SBPCORI0005,
									dictionaryLocal.SBPCORI0306
									],
							writable : false
						});
			});
			
			return this.instance;
		} ]
	});

	angular.module('SBPM.RootService', []).provider('RootService',
			RootServiceProvider);
}());
