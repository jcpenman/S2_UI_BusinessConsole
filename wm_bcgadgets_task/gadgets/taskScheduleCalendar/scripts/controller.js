// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

'use strict';
/**
* taskScheduleCalendar
* 
* This function provides an AngularJS Controller for the gadget. It should contain the business logic to control the flow of the data in the gadget. 
* Refer to https://docs.angularjs.org/guide/controller
*/
     var taskScheduleCalendar_0EC66CEC_FFD7_1033_AA77_1_Controller = BaseController.extend({
       
       /** Constructor function to handle the initialization of the controller. 
       */
       init : function($scope, restClient,eventBus,log,config,timeout,GadgetService,compile,uiCalendarConfig,LocalizationService,UtilService,SharedService,RootService) {
	       try{
				/*
				* Initialize the BaseController with the $scope, eventBus and restClient object 
				*/
				this._super($scope,eventBus,restClient);
				this.$scope.restClient = restClient;
				this.$scope.eventBus = eventBus;
				this.$scope.uiCalendarConfig=uiCalendarConfig;
				this.$scope.gadgetService = GadgetService;
				this.$scope.utilService = UtilService;
				this.$scope.sharedService = SharedService;
				this.$scope.rootService = RootService;
				this.$scope.compile = compile;
				this.$scope.timeout=timeout;
				this.$scope.filterFieldList = [];
				this.$scope.schedulerCalendar = 'schedularCalendar_' + this.$scope.utilService.generateUUID();

				if(!config.params)
					config.params = {};
				this.$scope.config=config;
				this.$scope.date = new Date();
				
				
				/* Initialize scope functions here, if required.
				*/
				//this.$scope.restInvocation();
				
				if(this.$scope.validateConfig()){ // check whether TaskSerachQuery Preferences are loaded, if so init the calendar otherwise invoke the REST to fetch the user preference 
					this.$scope.initEvents();
				}else{
					this.$scope.getPreferences();
				}

				this.$scope.$on("localizeResourcesUpdated", function(event,object){
	    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
	    			$scope.i18n = LocalizationService.dictionary;
	    		});
	    		
	    		if(LocalizationService.dictionary){
	    			$scope.config.geti18n = function() { return LocalizationService.dictionary; };
	    			$scope.i18n = LocalizationService.dictionary;
	    		}
				
				this.$scope.instance = "taskScheduleCalendar_0EC66CEC_FFD7_1033_AA77_1_Controller";
	              
	       }catch(exception){
	    	   console.error("Gadget Exception in init block of taskScheduleCalendar_0EC66CEC_FFD7_1033_AA77_1_Controller: "+exception);
	       }
              
       },
       
       defineListeners:function(){
	    	 var _this = this;
	   		_this._super();
	   		_this.eventBus.addEventListener(EventConstants.GET_SCHEDULED_ALL_TASK_LIST,_this._handleEvents.bind(_this));
	   		_this.eventBus.addEventListener(EventConstants.GET_SCHEDULED_ALL_TASK_LIST_REFRESH,_this._handleEvents.bind(_this));
	   		_this.eventBus.addEventListener(EventConstants.USER_PREFERENCES_LOADED,_this._handleEvents.bind(_this));
       },
       
       destroy : function(event) {
   			var _this = this;
	   		_this._super();
	   		_this.eventBus.removeEventListener(EventConstants.GET_SCHEDULED_ALL_TASK_LIST ,_this._handleEvents.bind(_this));
	   		_this.eventBus.removeEventListener(EventConstants.GET_SCHEDULED_ALL_TASK_LIST_REFRESH,_this._handleEvents.bind(_this));
	   		_this.eventBus.removeEventListener(EventConstants.USER_PREFERENCES_LOADED,_this._handleEvents.bind(_this));
       },
       
       _handleEvents:function(eventType,payload,context){
	   		var _this = this;
			var calendar=_this.$scope.schedulerCalendar;
			var uiCalendarConfig=_this.$scope.uiCalendarConfig;
			switch(eventType){
				case EventConstants.USER_PREFERENCES_LOADED:
					_this.$scope.refreshTaskData();
					break;
				case EventConstants.GET_SCHEDULED_ALL_TASK_LIST_REFRESH:
					_this.$scope.showCalendarLoader();
					var evLen=_this.$scope.events.length;
					var newlen = 0;
					
					var filterFieldMap = {};
					var calendarTaskSearchQuery = JSON.parse(angular.copy(_this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CALENDAR_TASK_SEARCH_QUERY))).taskSearchQueryHolder;
					_this.$scope.filterFieldList = [];
					for(var i=0;i<calendarTaskSearchQuery.length;i++){
						var query = calendarTaskSearchQuery[i];
						filterFieldMap[query.filterField] = query.isBusinessData == true ? query.businessDataField : query.filterField;
						_this.$scope.filterFieldList.push(filterFieldMap[query.filterField]);
					}
					
					var defaultColumn = _this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.TASKTYPE_DEFAULT_ID);
								
					if(!_this.$scope.utilService.isNull(_this.$scope.alltaskDetailsListRefresh)){
						var filterKeys = Object.keys(_this.$scope.alltaskDetailsListRefresh);
						for(var k=0;k<filterKeys.length;k++){
							var taskFilterKey = filterKeys[k];
							var taskDetailsPerFilter = _this.$scope.alltaskDetailsListRefresh[taskFilterKey];
							
							newlen += parseInt(taskDetailsPerFilter.totalRecords);
							
							for(var i =0; i<taskDetailsPerFilter.totalRecords;i++){
								var taskInfo = taskDetailsPerFilter.tasks[i];
								var filterKey = taskFilterKey == 'taskScheduledDate'?'taskScheduleDate':taskFilterKey;
								var filterDate = taskInfo[filterKey]; // First try to fetch the filter field from task Info, if not present then fetch it from Business Data
								if(!_this.$scope.utilService.isDefined(filterDate)){
									filterDate = taskInfo.taskData[filterFieldMap[filterKey]];
								}
								
								var date = new Date(filterDate);
								var d = date.getDate();
							    var m = date.getMonth();
							    var y = date.getFullYear();
							    var h= date.getHours();
							    var min= date.getMinutes();
							    var s = date.getSeconds();
							    var title =  taskInfo.name;
								var statusIcon = _this.$scope.sharedService.getTaskStatusIconByName(taskInfo.status);
								var defaultColumnValue = (defaultColumn == TASK_ID_DISPLAY_CONSTANT.TASK_NAME  && taskInfo.name && taskInfo.name.trim().length > 0) ? taskInfo.name :
									(defaultColumn == TASK_ID_DISPLAY_CONSTANT.CUSTOM_ID  && taskInfo.customTaskID && taskInfo.customTaskID.trim().length > 0 ? taskInfo.customTaskID : taskInfo.id);
								
								uiCalendarConfig.calendars[calendar].fullCalendar('addEventSource',{
									backgroundColor : '#7EA3F7',
									rendering : 'background',
									statusIcon : statusIcon,
									status : taskInfo.status,
									taskAppName : taskInfo.taskType.taskAppName,
									taskTypeName : taskInfo.taskType.taskTypeName,
									id : taskInfo.id,
									priority : taskInfo.priority,
									description : taskInfo.description,
									defaultColumnFieldValue : defaultColumnValue,
									title : title,
									start : new Date(y, m, d, h, min, s),
									allDay : true,
									stick : true
								});
								
								_this.$scope.events[i] = {
									backgroundColor : '#7EA3F7',
									rendering : 'background',
									statusIcon : statusIcon,
									status : taskInfo.status,
									taskAppName : taskInfo.taskType.taskAppName,
									taskTypeName : taskInfo.taskType.taskTypeName,
									id : taskInfo.id,
									taskTypeId : taskInfo.taskTypeId,
									priority : taskInfo.priority,
									description : taskInfo.description,
									defaultColumnFieldValue : defaultColumnValue,
									title : title,
									start : new Date(y, m, d, h, min, s),
									allDay : true,
									stick : true
								};
							}
						}
					}	
					
					uiCalendarConfig.calendars[calendar].fullCalendar('refetchEvents');
					if(newlen<evLen){
						var lengthVariation = evLen-newlen;
						for(var j=newlen;j<evLen;j++){
							_this.$scope.events[j]={};
						}
					}
					_this.$scope.hideCalendarLoader();
					break;
			   case EventConstants.GET_SCHEDULED_ALL_TASK_LIST:
				   _this.$scope.showCalendarLoader();
				   var filterFieldMap = {};
					var calendarTaskSearchQuery = JSON.parse(angular.copy(_this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CALENDAR_TASK_SEARCH_QUERY))).taskSearchQueryHolder;
					_this.$scope.filterFieldList = [];
					for(var i=0;i<calendarTaskSearchQuery.length;i++){
						var query = calendarTaskSearchQuery[i];
						filterFieldMap[query.filterField] = query.isBusinessData == true ? query.businessDataField : query.filterField;
						_this.$scope.filterFieldList.push(filterFieldMap[query.filterField]);
					}
					
					var defaultColumn = _this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.TASKTYPE_DEFAULT_ID);
					
					if(!_this.$scope.utilService.isNull(_this.$scope.alltaskDetailsList)){
						var filterKeys = Object.keys(_this.$scope.alltaskDetailsList);
						for(var k=0;k<filterKeys.length;k++){
							var taskFilterKey = filterKeys[k];
							var taskDetailsPerFilter = _this.$scope.alltaskDetailsList[taskFilterKey];
							for(var i =0 ; i< taskDetailsPerFilter.totalRecords;i++){
								var taskInfo = taskDetailsPerFilter.tasks[i];
								var filterKey = taskFilterKey == 'taskScheduledDate'?'taskScheduleDate':taskFilterKey;
								var filterDate = taskInfo[filterKey]; // First try to fetch the filter field from task Info, if not present then fetch it from Business Data
								if(!_this.$scope.utilService.isDefined(filterDate)){
									filterDate = taskInfo.taskData[filterFieldMap[filterKey]];
								}
								
								var date = new Date(filterDate);
								var d = date.getDate();
							    var m = date.getMonth();
							    var y = date.getFullYear();
							    var h= date.getHours();
							    var min= date.getMinutes();
							    var s = date.getSeconds();
							    var title =  taskInfo.name;
							    var statusIcon = _this.$scope.sharedService.getTaskStatusIconByName(taskInfo.status);
							    var defaultColumnValue = (defaultColumn == TASK_ID_DISPLAY_CONSTANT.TASK_NAME  && taskInfo.name && taskInfo.name.trim().length > 0) ? taskInfo.name :
									(defaultColumn == TASK_ID_DISPLAY_CONSTANT.CUSTOM_ID  && taskInfo.customTaskID && taskInfo.customTaskID.trim().length > 0 ? taskInfo.customTaskID : taskInfo.id);
							    
								uiCalendarConfig.calendars[calendar].fullCalendar('addEventSource',{
									backgroundColor : '#7EA3F7',
									rendering : 'background',
									statusIcon : statusIcon,
									status : taskInfo.status,
									taskAppName : taskInfo.taskType.taskAppName,
									taskTypeName : taskInfo.taskType.taskTypeName,
									id : taskInfo.id,
									priority : taskInfo.priority,
									description : taskInfo.description,
									defaultColumnFieldValue : defaultColumnValue,
									title : title,
									start : new Date(y, m, d, h, min, s),
									allDay : true,
									stick : true
								});
								
								_this.$scope.events[i] = {
									backgroundColor : '#7EA3F7',
									rendering : 'background',
									statusIcon : statusIcon,
									status : taskInfo.status,
									taskAppName : taskInfo.taskType.taskAppName,
									taskTypeName : taskInfo.taskType.taskTypeName,
									id : taskInfo.id,
									taskTypeId : taskInfo.taskTypeId,
									priority : taskInfo.priority,
									description : taskInfo.description,
									defaultColumnFieldValue : defaultColumnValue,
									title : title,
									start : new Date(y, m, d, h, min, s),
									allDay : true,
									stick : true
								};
							}
						}

						uiCalendarConfig.calendars[calendar].fullCalendar('refetchEvents');
					}
					_this.$scope.hideCalendarLoader();
					break;
			}
       },
       
       defineScope : function() {
	       try{
		   		var _this = this;
				var uiCalendarConfig=_this.$scope.uiCalendarConfig;
				var timeout=_this.$scope.timeout;
				  
				this.$scope.events = []; /* event source that contains custom events on the scope */
				this.$scope.eventSources = [this.$scope.events]; /* event sources array*/
				var date = new Date();
			    var d = date.getDate();
			    var m = date.getMonth();
			    var y = date.getFullYear();
			    
			    
			    this.$scope.validateConfig = function(){
			    	if(_this.$scope.utilService.isEmpty(_this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CALENDAR_TASK_SEARCH_QUERY))){
			    		return false;
			    	}else{
			    		return true;
			    	}
			    };
			    
				this.$scope.getPreferences = function(){
					var userPreferenceInput = [];
					userPreferenceInput.push({"preferenceName" : PREFERENCE_CONSTANTS.CALENDAR_TASK_SEARCH_QUERY,"preferenceType" : "sbpmPreferences"});
					userPreferenceInput.push({"preferenceName" : PREFERENCE_CONSTANTS.CURRENT_USER_DATEFORMAT,"preferenceType" : "sbpmReadOnlyPreference"});
					userPreferenceInput.push({"preferenceName" : PREFERENCE_CONSTANTS.CURRENT_USER_TIMEFORMAT,"preferenceType" : "sbpmReadOnlyPreference"});
					var data = {"userPreferenceInput" : userPreferenceInput};
					_this.restClient.invoke(REST_URLS.GET_MULTIPLE_USER_PREFRENECES,function(response){
						if(response){
							_this.$scope.sharedService.setMultipleUserPreferences(response);
							_this.$scope.initEvents();
						}
					},function(response){
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.GET_MULTIPLE_USER_PREFRENECES.url,"source":_this.$scope.instance});
					},PARAM_CONSTANTS.EMPTY,data);
				};
				
			    /**
			     * Launch the Calendar Settings Dialog
			     */
			    this.$scope.launchCalendarSettingsDialog = function(){
					_this.restClient.invoke(REST_URLS.CANDYBARS_GET_TASK,function(response,status,headers,config){
						if(response && response.taskTypeCandybars){
							_this.$scope.taskTypeCandybarsList = response.taskTypeCandybars;
							_this.$scope.eventBus.fireEvent(EventConstants.REGISTER_SCHEDULED_CALENDER_EVENTS);
						}
					},function(response,status,headers,config){
						_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.CANDYBARS_GET_TASK.url,"source":_this.$scope.instance});
					});
					jQuery('#calendarSettings').modal({
			            backdrop: false,
			            keyboard: true,
			            show: false
			        });
					jQuery('#calendarSettings').modal();
				};
				 
				/**
				 * On Gadget load, register the required events.
				 */
			    this.$scope.initEvents=function(){
			 	   _this.$scope.uiConfig = {
			 		      calendar:{
			 		    	  height: 260,
			 		    	  editable: false,
			 		    	  eventDurationEditable: false,
			 		    	  selectable:true,
			 		    	 lang : _this.$scope.getLocaleLanguage(),
			 		    	  header:{
			 		    		  left: 'title',
			 		    		  center: 'description',
			 		    		  right: 'today prev,next'
			 		    	  },
			 		    	  buttonText: {
			 		    		 today: _this.$scope.sharedService.i18n.SBPCORI0596,
			 		    	  },
			 		    	  eventClick:_this.$scope.alertOnEventClick,
			 		    	  dayClick:_this.$scope.dayClick,
			 		    	  viewRender: function(view, element){
			 		    			_this.$scope.storeView=view;
				    				_this.$scope.storeElement=element;
				    				_this.$scope.getUpatedCalendarTasks(view);
			 		    	  },
			 		      }
			 	   };
			    };
				
				/**
				 * Placeholder for alert on event click
				 */
			    this.$scope.alertOnEventClick = function( data, jsEvent, view){
			    	
			    };
			    
			    this.$scope.getLocaleLanguage = function(){
			    	var localeLanguage = "en";
			    	if(language){
			    		var splittedValue = language.split("-");
			    		if(splittedValue.length >0){
			    			localeLanguage = splittedValue[0];
			    		}
			    	}
			    	return localeLanguage;
			    };
			    
			    /**
			     * On each day click, opens the popup dialog with list task instance associated with that day.
			     */
			    this.$scope.dayClick = function(dateEvent, allDay, jsEvent, view) {
		        	var date = new Date(dateEvent);
		        	var date2 = new Date(date.getFullYear(), date.getMonth(), date.getDate()+1);
		        	var todaysEvents =  _this.$scope.uiCalendarConfig.calendars[_this.$scope.schedulerCalendar].fullCalendar('clientEvents', function(event) {
		        		return event.start >= date && event.start < date2;
		        	});
		        	
		        	jQuery("#cal-popover").remove(); // on each day click remove the existing pop-over dialog
		        	 
		        	if(todaysEvents.length>0){
		        		_this.$scope.captureEvents=todaysEvents;
		        		var calendarThisElement= jQuery(this);
		        		//_this.$scope.setShowNose(false);
		        		_this.$scope.timeout(function(){
		        			// need to come up with a proper solution 
		        			var calendarContentHtml = _this.$scope.getPopoverContent(calendarThisElement,1);
		        			jQuery(".fc-highlight").popover({
			        	        title: FIELD_CONSTANTS[_this.$scope.filterFieldList.toString()],
			        	        placement: 'bottom',
			        	        content: calendarContentHtml,
			        	        html: true,
			        	        container: 'body',
			        	        trigger:'click',
			        	        template:'<div id="cal-popover" class="cal-popover popover popover-custom" role="tooltip"><div class="arrow"></div><h3 class="popover-title"></h3><div class="popover-content"></div></div>',
			        	        
			        	    }).popover('show');
		        		});
		        	  }
		        };
			     
		        /**
		         * Fetch the content of popover dialog, helper function for dayClick()
		         */
		        this.$scope.getPopoverContent=function(calendarThisElement,iterationCount){
		        	var calendarContentHtml = '';
        			if((calendarThisElement.parent().find('.content-calendar').attr('id')==undefined || calendarThisElement.parent().find('.content-calendar').attr('id')!='popoverTasks')&& iterationCount<20){
        				calendarContentHtml=_this.$scope.getPopoverContent(calendarThisElement.parent(),iterationCount+1);
        			}else{
        				calendarContentHtml=jQuery(calendarThisElement.parent().find('.content-calendar').html());
        				_this.$scope.compile(calendarContentHtml.find('.send-reminder-btn'))(_this.$scope); // compile send reminder btn separately
        				_this.$scope.compile(calendarContentHtml.find('a'))(_this.$scope); // compile launch details page link separately. to avoid duplicate rows.
        				return calendarContentHtml;
        			}
	        		return calendarContentHtml;
	        	};
			     
	        	/**
	        	 * Renders the calendar, helper function for initEvents()
	        	 * @deprecated use getUpatedCalendarTasks(view ,element) instead
	        	 */
	        	this.$scope.viewRender=function(view, element) {
	        		 var jsonData = {"pageSize":500,"pageNum":1,"pageCountReq":"true","searchInbox": "true","includeBusinessData":false,"searchTerms":[{"termName":"status","operator":"=","termValue":"scheduled"}]};
	        		 var searchObj = {};
	        		 searchObj.termValue=view.intervalStart.format();
	        		 searchObj.operator="between";
	        		 searchObj.termName="taskScheduleDate";
	        		 jsonData.searchTerms.push(searchObj);
	        		 _this.$scope.storejsonForRefresh =jsonData; 
	        		 _this.$scope.storeView=view;
	        		 _this.$scope.storeElement=element;
        			_this.restClient.invoke(REST_URLS.TASK_LIST_POST, function(response,status, headers, config,scope) {
        				_this.$scope.alltaskDetailsList = response.tasks;
        				if(_this.$scope.alltaskDetailsList && _this.$scope.alltaskDetailsList.length>0){
        				_this.eventBus.fireEvent(EventConstants.GET_SCHEDULED_ALL_TASK_LIST);
        				_this.$scope.eventSources = [_this.$scope.events];
        				}
        				//_this.$scope.uiCalendarConfig.calendars[calendar].fullCalendar('refetchEvents');
        			}, function(response,status, headers, config,scope) {
        				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.TASK_LIST_POST.url,"source":_this.$scope.instance});
        			},null,jsonData,_this.$scope);
		        	   
		       };
		       
		       /**
		        *  Renders the calendar, helper function for initEvents()
		        */
				this.$scope.getUpatedCalendarTasks = function(view,isRefresh){
					_this.$scope.showCalendarLoader();
					var _isRefresh = isRefresh;
					var calendarTaskSearchQuery = JSON.parse(angular.copy(_this.$scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CALENDAR_TASK_SEARCH_QUERY)));
					var restURL = REST_URLS.CALENDAR_TASKS;
					
					var taskSearchQueryHolder = [];
					
					if(calendarTaskSearchQuery && calendarTaskSearchQuery["taskSearchQueryHolder"]){
						taskSearchQueryHolder = calendarTaskSearchQuery["taskSearchQueryHolder"];
					}else{
						_this.$scope.hideCalendarLoader();
						return;
					}
					
					for(var i=0;i<taskSearchQueryHolder.length;i++){
						if(taskSearchQueryHolder[i].searchTerms.last().termValue == "THIS_MONTH"){
							taskSearchQueryHolder[i].searchTerms.last().termValue = view.intervalStart.format();
						}
					}
					var jsonData = calendarTaskSearchQuery;
					
					if(taskSearchQueryHolder && taskSearchQueryHolder.length==1 && taskSearchQueryHolder[0] && taskSearchQueryHolder[0].searchTerms.length == 2){
						if(taskSearchQueryHolder[0].searchTerms[1].termName == "taskScheduleDate"){
							taskSearchQueryHolder[0].searchTerms[1].termValue = view.intervalStart.format();
							restURL =  REST_URLS.TASK_LIST_POST;
							jsonData = taskSearchQueryHolder[0];
						}
					}
					
					_this.$scope.restClient.invoke(restURL, function(response,status, headers, config,scope) {
						if(restURL == REST_URLS.CALENDAR_TASKS){
		    				if(_isRefresh){
		    					_this.$scope.alltaskDetailsListRefresh = response;
		    				}else{
		    					_this.$scope.alltaskDetailsList = response;
		    				}
						}else{
							if(_isRefresh){
								_this.$scope.alltaskDetailsListRefresh = {"taskScheduleDate" : response};
							}else{
								_this.$scope.alltaskDetailsList = {"taskScheduleDate" : response};
							}
						}
						if(_isRefresh){
							_this.$scope.eventBus.fireEvent(EventConstants.GET_SCHEDULED_ALL_TASK_LIST_REFRESH);
						}else{
							_this.$scope.eventBus.fireEvent(EventConstants.GET_SCHEDULED_ALL_TASK_LIST);
						}
						_this.$scope.hideCalendarLoader();
					}, function(response,status, headers, config,scope) {
						_this.$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + restURL.url,"source":_this.$scope.instance});
						_this.$scope.hideCalendarLoader();
					},null,jsonData);
				};
				
		       /**
		        * Change the view of the calendar. Month/week/day view 
		        */
        	   this.$scope.changeView = function(view,calendar) {
    		        uiCalendarConfig.calendars[_this.$scope.schedulerCalendar].fullCalendar('changeView',view);
    		   };
	    	
    		   /**
    		    * Refresh the calendar.
    		    */
    		   this.$scope.refreshTaskData=function(){
    			   _this.$scope.getUpatedCalendarTasks(_this.$scope.storeView,true);
			  };
				
			  /**
			   * Watch method for events
			   */
			  this.$scope.calWatch = function(event) {
				  return "" + event.description+event.priority+event.id;
			  };
				   
			  /**
			   * Helper method to launch the Task Details Page after removing the existing pop-up dialog
			   */
			  this.$scope.launchTaskDetailsModal = function(taskId,taskTypeId){
				  jQuery('#cal-popover').remove();
				  _this.$scope.gadgetService.launchTaskDetailsModal(taskId.toString(),taskTypeId);
			  };
			  
			  /**
			   * Get formatter date for calendar
			   * @param date
			   */
			  this.$scope.getFormattedDate = function(date){
				  var currentUserDateFormat = _this.$scope.sharedService.getUserPreferenceByName("currentUserDateFormat");
				  if(currentUserDateFormat){
					  return moment(date).format(currentUserDateFormat.toUpperCase());
				  } else {
					//get format as per locale
					var currentLocaleFormat = moment.localeData()._longDateFormat["LLLL"];
					//removing time values(if present)
					var requiredLocaleFormat = currentLocaleFormat.replace("LT", "");
					return moment(date).format(requiredLocaleFormat);  
				  }
			  };
			  
				   
	       }catch(exception){
	    	   console.error("Gadget Exception in defineScope block of taskScheduleCalendar_0EC66CEC_FFD7_1033_AA77_1_Controller: "+exception);
	       }  
       },
});
/*
* Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
*/
taskScheduleCalendar_0EC66CEC_FFD7_1033_AA77_1_Controller.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','config','$timeout', 'GadgetService', '$compile','uiCalendarConfig',
                                                                      'LocalizationService','UtilService','SharedService','RootService'];

