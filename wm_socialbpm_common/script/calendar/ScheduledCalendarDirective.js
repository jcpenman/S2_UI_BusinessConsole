
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module('BC.schduledcalendar', []).directive('bccalendar',['PermissionService','SharedService','UtilService','PartialsLoaderService', function (PermissionService,SharedService,UtilService,PartialsLoaderService) {
    return {
        restrict: 'E, A, C',
        
        link: function (scope, element, attrs, controller) {
        	
        	/**
        	 *  Local Variables
        	 **/
        	var selfScope = scope;
        	var localElement = element;
        	var taskSearchQueryHolder;
        	var searchTermsInProgress; // To-Do remove this once we fetch the all the required terms in one search. 
        	var queryholderLength;
        	var queryInitialized; 
        	var executedLength;
        	
        	var sharedService = SharedService;
        	var utilService = UtilService;
        	var partialsLoaderService = PartialsLoaderService;
        	
        	var savedSearchSearchTerms = {};
        	
        	selfScope.showCalendarLoader = function(){
        		localElement.closest(".calendar-tasks-container").find(".calandar-task-loader-holder").removeClass("hide");
        	};
        	
        	selfScope.hideCalendarLoader = function(){
        		localElement.closest(".calendar-tasks-container").find(".calandar-task-loader-holder").addClass("hide");
        	};
        	
        	selfScope.$on('TaskTypeCandybarsListLoaded', function() {
        		executedLength = 0;
        		var query = taskSearchQueryHolder[0];
        		if(query.includeBusinessData == true){
        			var selectedTaskTypeID = query.searchTerms[0].termValue;
        			searchTermsInProgress =2;
        			queryInitialized = false;
        			localElement.find(".calendar-search-container .calendar-taktype-list-container .taskTypeList").first().val(selectedTaskTypeID).trigger("change");
        			localElement.find("#showOnlyMyTask").prop("checked",(query.searchInbox == "true" || query.searchInbox == true));
    			}else{
    				queryInitialized = true;
    				searchTermsInProgress = 0;
    			}
        	});
        	
        	/**
        	 * Initialize Calendar Settings
        	 */
        	
        	function initCalendarSettingsModal(){
        		if(selfScope.selectedTaskTypeId && selfScope.selectedTaskTypeId.trim().length>0){
        			localElement.find(".taskTypeList").val(selfScope.selectedTaskTypeId);
        		}
        		if(localElement.find(".calendar-search-container .custom-search-block").length < 2){
        			localElement.find(".calendar-taktype-list-container .bc-saved-search-minus-icon").css("visibility","hidden");
        		}
        	}
        	
        	/**
        	 * Initialize the Calendar the saved filter fields
        	 */
        	function initCalendarSavedFilters(){
        		var calendarTaskSearchQuery = JSON.parse(angular.copy(selfScope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CALENDAR_TASK_SEARCH_QUERY)));
        		var calendarSearchContainer = localElement.find(".calendar-search-container"); 
        		calendarSearchContainer.find(".calendar-taktype-list-container .bc-saved-search-minus-icon").each(function(e){
        			jQuery(this).trigger("click"); // Clear All the elements
        		});
        		calendarSearchContainer.find(".calendar-taktype-list-container .taskTypeList").val("")// reset to default
        		calendarSearchContainer.find(".savedSearchListPerTaskType").val("");
//        		calendarSearchContainer.find(".calendar-filter-fields").val("");
        		calendarSearchContainer.find("#showOnlyMyTask").prop("checked",false);
        		
        		taskSearchQueryHolder = calendarTaskSearchQuery["taskSearchQueryHolder"];
        		executedLength = 0;
        		queryholderLength = taskSearchQueryHolder.length;
        		
        	}
        	
        	/**
        	 * Detach Plus Minus Click Handler
        	 */
        	function detachPlusMinusClickHandler(elementToHandle){
        		var tempElement = element;
        		if(elementToHandle){
        			tempElement = elementToHandle
        		}
        		tempElement.find(".calendar-filter-field-container .bc-saved-search-plus-icon").unbind("click");
        		tempElement.find(".calendar-filter-field-container .bc-saved-search-minus-icon").unbind("click");
        		
        		tempElement.find(".calendar-taktype-list-container .bc-saved-search-plus-icon").unbind("click");
        		tempElement.find(".calendar-taktype-list-container .bc-saved-search-minus-icon").unbind("click")
        		
        	}
        	
        	/**
        	 * Attach Plus Minus Click Handler
        	 */
        	function attachPlusMinusClickHandler(elementToHandle){
        		var tempElement = element;
        		if(elementToHandle){
        			tempElement = elementToHandle;
        		}
        		
         		tempElement.closest("#calendarSettings").find(".calendar-taktype-list-container .bc-saved-search-plus-icon").unbind("click").click(function(){    		
            		//Cloning the first element appending to the html
        			var selectedElement = jQuery(this);
        			var container = selectedElement.closest(".calendar-search-container");
        			var allElements= container.find(".custom-search-block");
        			var lastElement = container.find(".custom-search-block").last();
        			
    				var cloneElement = lastElement.clone();
        			// Append cloned Element
        			container.append(cloneElement.wrap('<p>').parent().html());
        			
        			if(container.find(".custom-search-block").length >1){
        				container.find(".calendar-taktype-list-container .bc-saved-search-minus-icon").css("visibility","visible");
        			}
            		detachPlusMinusClickHandler(selectedElement);
            		attachPlusMinusClickHandler(selectedElement);
            		if(!queryInitialized){
            			if(executedLength < queryholderLength){
            				container.find(".custom-search-block").last().find(".taskTypeList").val(taskSearchQueryHolder[executedLength].searchTerms[0].termValue).trigger("change");
            			}
            		}else{
            			container.find(".custom-search-block").last().find(".taskTypeList").val("").trigger("change");
            		}
            	});
         		
        		tempElement.closest("#calendarSettings").find(".calendar-filter-field-container .bc-saved-search-plus-icon").unbind("click").click(function(){    		
            		//Cloning the first element appending to the html
        			var selectedElement = jQuery(this);
        			var container = selectedElement.closest(".calendar-filter-field-container");
        			var allElements= container.find(".criteria");
        			var lastElement = container.find(".criteria").last();
        			
        			if(lastElement.find(".criteria-combo-box option:enabled").length > 1){
        				var cloneElement = lastElement.clone();
            			cloneElement.find(".criteria-combo-box").find("option:selected").attr("disabled","disabled").removeAttr("selected");
            			cloneElement.find(".criteria-combo-box option:enabled:first").attr({selected:"selected",enabled:"enabled"});
            			var selectedVal = cloneElement.find(".criteria-combo-box option:enabled:first").val();
            			allElements.find(".criteria-combo-box option[value='" +selectedVal + "']").removeAttr("enabled").attr("disabled","disabled");
            			// Append cloned Element
            			container.append(cloneElement.wrap('<p>').parent().html());
             			container.find(".criteria .bc-saved-search-plus-icon").css("visibility","visible");
        			}
        			
            		detachPlusMinusClickHandler(selectedElement);
            		attachPlusMinusClickHandler(selectedElement);
            	});
        		tempElement.closest("#calendarSettings").find(".calendar-filter-field-container .bc-saved-search-minus-icon").unbind("click").click(function(){  
        			var selectedElement = jQuery(this);
        			var container = selectedElement.closest(".calendar-filter-field-container");
        			if(container.children().length>1){
        				var deleteOptionVal = selectedElement.closest(".criteria").find(".criteria-combo-box :selected").val();
        				selectedElement.closest(".criteria").remove();
        				var allElements= container.find(".criteria");
        				allElements.find(".criteria-combo-box option[value='" +deleteOptionVal + "']").removeAttr("disabled").attr("enabled","enabled");
        				if(container.find(".criteria").last().find(".criteria-combo-box option").length >=2){
        					container.find(".criteria .bc-saved-search-plus-icon").css("visibility","visible");
            			}
        			}
            	});
        		
        		tempElement.closest("#calendarSettings").find(".calendar-taktype-list-container .bc-saved-search-minus-icon").unbind("click").click(function(){  
        			var selectedElement = jQuery(this);
        			if(selectedElement.closest(".calendar-search-container").find(".custom-search-block").length == 2){
        				selectedElement.closest(".calendar-search-container").find(".calendar-taktype-list-container .bc-saved-search-minus-icon").css("visibility","hidden");
        			}
        			if( selectedElement.closest(".calendar-search-container").find(".custom-search-block").length > 1){
        				selectedElement.closest(".custom-search-block").remove();
        			}
        			
            	});
        		
        		
            	/**
            	 * TaskType dropdown change event
            	 */
        		tempElement.closest("#calendarSettings").find(".taskTypeList").each(function(e){
            		jQuery(this).unbind("change").change(function(){
            			var currentElement = jQuery(this);
                		var settingsPanel = currentElement.closest("#calendarSettings");
                		var selectedTaskType = jQuery(this).find("option:selected").attr("tasktypename");
                		var selectedTaskTypeId = currentElement.val();
                		selfScope.selectedTaskTypeId=selectedTaskTypeId;
                		var savedSearchSelectionBox = currentElement.closest(".custom-search-block").find(".savedSearchListPerTaskType");
                		var calendarFilterFieldSelectionBox = currentElement.closest(".custom-search-block").find(".calendar-filter-fields");
                		
                		// clear all filter elements
                		currentElement.closest("#calendarSettings").find(".calendar-filter-field-container .bc-saved-search-minus-icon").each(function(){
                			jQuery(this).trigger("click");
                		});
                		
                		// Remove the existing business data fields
                		calendarFilterFieldSelectionBox.find("option[datatype='indexfields']").remove()
                		
                		if(selectedTaskType){
                			// Enable Calendar Fileter Fields
                			calendarFilterFieldSelectionBox.closest(".control-group").removeClass("disabled");
                			calendarFilterFieldSelectionBox.closest(".control-group").css("pointer-events","all");
            				calendarFilterFieldSelectionBox.removeAttr("disabled");
            				
        	        		var savedSearchName = selectedTaskType+"_TLM";
        	        		selfScope.restClient.invoke(REST_URLS.GET_SAVED_SEARCH,function(response,status,headers,config){
        	        			if(response && response.savedSearchInput && response.savedSearchInput.length >0){
        	        				savedSearchSearchTerms[selectedTaskTypeId] = response.savedSearchInput;
        	        				savedSearchSelectionBox.empty();
        	        				for(var i=0;i<response.savedSearchInput.length;i++){
        	        					savedSearchSelectionBox.append("<option value='"+response.savedSearchInput[i].ID +"'>" + response.savedSearchInput[i].displayName+"</option>" );
        	        				}
        	        				savedSearchSelectionBox.closest(".control-group").removeClass("disabled");
        	        				savedSearchSelectionBox.removeAttr("disabled");
        	        			}else{
        	        				currentElement.closest(".custom-search-block").find(".savedSearchListPerTaskType").empty();
        	        				savedSearchSelectionBox.closest(".control-group").addClass("disabled");
        	        				savedSearchSelectionBox.attr("disabled","disabled");
        	        			}
        	        			if(!queryInitialized){
    	        					searchTermsInProgress--;
    	        					savedSearchSelectionBox.val(taskSearchQueryHolder[executedLength].savedSearchID);
    	        					if(searchTermsInProgress ==0 ){
    	        						currentElement.closest(".custom-search-block").find("#showOnlyMyTask").prop("checked",(taskSearchQueryHolder[executedLength].searchInbox == "true" || taskSearchQueryHolder[executedLength].searchInbox == true));
    	        						if(executedLength +1  < queryholderLength){
        	        						executedLength = executedLength + 1;
        	        						searchTermsInProgress = 2;
        	        						savedSearchSelectionBox.closest(".custom-search-block").find(".calendar-taktype-list-container .bc-saved-search-plus-icon").trigger("click");
    	        						}else{
    	        							queryInitialized = true;
    	        						}
    	        					}
    	        				}
        	        		},function(response,status,headers,config){
        	        			selfScope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.GET_SAVED_SEARCH.url + "/" + savedSearchName,"source":selfScope.instance});
        	        		},"","","",savedSearchName);
        	        		
        	        		selfScope.restClient.invoke(REST_URLS.TASK_INDEX_FIELDS_GET,function(response,status,headers,config){
        	        			if(response && response != null && response != "null" && response.taskBusinessDataField && response.taskBusinessDataField.length>0){
        	        				selfScope.indexedFields  = response.taskBusinessDataField; 
        	        				for(var i=0;i<response.taskBusinessDataField.length;i++){
        	        					if(response.taskBusinessDataField[i].indexed == "true" && response.taskBusinessDataField[i].type == "java.util.Date")
        	        						calendarFilterFieldSelectionBox.append("<option datatype='indexfields' value='"+response.taskBusinessDataField[i].fieldName +"' termname='" + response.taskBusinessDataField[i].displayFieldName +"'>" + response.taskBusinessDataField[i].displayFieldName +"(Business Data)</option>" );
        	        				}
        	        				calendarFilterFieldSelectionBox.closest(".control-group").removeClass("disabled");
        	        				calendarFilterFieldSelectionBox.removeAttr("disabled");
        	        			}else{
        	        				selfScope.indexedFields = [];
        	        			}
        	        			if(!queryInitialized){
    	        					searchTermsInProgress--;
    	        					calendarFilterFieldSelectionBox.val(taskSearchQueryHolder[executedLength].searchTerms.last().termName);
    	        					if(searchTermsInProgress ==0 ){
    	        						currentElement.closest(".custom-search-block").find("#showOnlyMyTask").prop("checked",(taskSearchQueryHolder[executedLength].searchInbox == "true" || taskSearchQueryHolder[executedLength].searchInbox == true));
    	        						if(executedLength +1  < queryholderLength){
        	        						executedLength = executedLength + 1;
        	        						searchTermsInProgress = 2;
        	        						savedSearchSelectionBox.closest(".custom-search-block").find(".calendar-taktype-list-container .bc-saved-search-plus-icon").trigger("click");
    	        						}else{
    	        							queryInitialized = true;
    	        						}
    	        					}
    	        				}
        	        		},function(response,status,headers,config){
        	        			selfScope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.TASK_INDEX_FIELDS_GET.url,"source":selfScope.instance});
        	        			selfScope.indexedFields = [];
        	        		},"","","",selectedTaskTypeId);
                		}else{
                			// clear and disable the saved search dropdown box
                			currentElement.closest(".custom-search-block").find(".savedSearchListPerTaskType").empty();
                			savedSearchSelectionBox.closest(".control-group").addClass("disabled");
            				savedSearchSelectionBox.attr("disabled","disabled");
            				selfScope.indexedFields = [];
            				
            				calendarFilterFieldSelectionBox.closest(".control-group").addClass("disabled");
            				calendarFilterFieldSelectionBox.closest(".control-group").css("pointer-events","none");
            				calendarFilterFieldSelectionBox.attr("disabled","disabled");
                		}
            		});
            	});
        	}	
        	
        	

        	
        	
        	/**
        	 * Fetch the TasKID List for selected Filter criteria
        	 */
        	element.find("#calendarSettingsSubmit").unbind("click").click(function(){
        		//Get each custom-search-block
        		
        		var calendarTaskSearchQuery = [];
        		
        		
        		
        		var settingsModalDialog = element.closest("#calendarSettings");
        		var customSearchBlocks = settingsModalDialog.find(".custom-search-block");

        		var calendarSearchFilters = [];
        		
        		var selectedTaskTypeList = [];
        		var selectedSavedSearchIDList = [];
        		var selectedFilterFieldList = []
        		var validationErrors = [];
        		customSearchBlocks.each(function(e){
        			var template = sharedService.getCalendarTaskSearchQueryTemplate();
        			var termNameID=0;
        			var customSearchBlock = jQuery(this);
        			var selectedTaskType = customSearchBlock.find(".taskTypeList").val();
        			var selectedSavedSearchIDs = customSearchBlock.find(".savedSearchListPerTaskType").val();
        			var localSavedSearches = [];
        			
        			if(utilService.getType(savedSearchSearchTerms[selectedTaskType]) == utilService.DATATYPE_CONSTANTS.OBJECT){
        				localSavedSearches.push(savedSearchSearchTerms[selectedTaskType]);
        			}else if(utilService.getType(savedSearchSearchTerms[selectedTaskType]) == utilService.DATATYPE_CONSTANTS.ARRAY){
        				localSavedSearches = savedSearchSearchTerms[selectedTaskType];
        			}
        			
        			var searchTerms = [];
        			for(var i=0;i<localSavedSearches.length;i++){
        				var savedSearch = localSavedSearches[i];
        				if(savedSearch.ID == selectedSavedSearchIDs){
        					if(utilService.getType(savedSearch.searchTerms) == utilService.DATATYPE_CONSTANTS.OBJECT){
        						searchTerms.push(savedSearch.searchTerms);
        					}else if(utilService.getType(savedSearch.searchTerms) == utilService.DATATYPE_CONSTANTS.OBJECT){
        						searchTerms = savedSearch.searchTerms;
        					}
        					break;
        				}
        			}
        			template.savedSearchID = selectedSavedSearchIDs;
        			template.searchTerms[0].termValue = selectedTaskType; // update the taskType ID
        			for(var i=0;i<searchTerms.length;i++){
        				var term = searchTerms[i];
        				var termOperator;
        				if(term.termType == "date"){
        					termOperator = "between";
        				}else{
        					termOperator = "=";
        				}
        				template.searchTerms.push({"termName":term.termName,"termValue":[term.termValue],"operator":termOperator});
        			}
        			customSearchBlock.find(".calendar-filter-field-container .calendar-filter-fields").each(function(){ // As per the requirement, currently fetching only one element.
        				var selectedVal = jQuery(this).val();
        				var optionList  = jQuery(this).find("option[value='"+ selectedVal +"']");
        				template.filterField =  selectedVal ;
        				
        				if(optionList.attr("datatype") == "indexfields"){
        					template.isBusinessData = true;
        					template.businessDataField = optionList.attr("termname");  
        				}else{
        					template.isBusinessData = false;
        				}
        					
        			});
        			var isOnlyMyTask = customSearchBlock.find("#showOnlyMyTask").is(":checked");
        			template.searchInbox = isOnlyMyTask;
        			template.searchTerms.push({"termName":template.filterField,"termValue":"THIS_MONTH","operator":"between"});
        			calendarTaskSearchQuery.push(template);
        			
        			if(selfScope.utilService.isEmpty(selectedTaskType)){
        				validationErrors.push(selfScope.sharedService.i18n["SBPCORI0099"]);
        			}
        		});
        		
        		if(validationErrors.length > 0){
        			var message = MessageConstants.CALENDAR_TASKS_VALIDATION_FAILED;
        			partialsLoaderService.launchAlertBox(message);
        			return;
        		}
        		localElement.closest('#calendarSettings').modal('hide');
        		var jsonData = {"taskSearchQueryHolder":calendarTaskSearchQuery};
        		var preferenceObjectList = [];
    			preferenceObjectList.push({"preferenceName":"calendarTaskSearchQuery","preferenceValue":JSON.stringify(jsonData),"preferenceType":"taskSbpUserPreferences"});
    			selfScope.sharedService.updateMultipleUserPreference(preferenceObjectList,true, selfScope.sharedService.i18n["SBPCORI1004"]); 
        		
    			selfScope.showCalendarLoader();
        		selfScope.restClient.invoke(REST_URLS.CALENDAR_TASKS,function(response,status,headers,config){
        			if(response && selfScope.utilService.getType(response) == selfScope.utilService.DATATYPE_CONSTANTS.OBJECT){
        				selfScope.alltaskDetailsListRefresh = response;
        				selfScope.eventBus.fireEvent(EventConstants.GET_SCHEDULED_ALL_TASK_LIST_REFRESH);
        				selfScope.hideCalendarLoader();
        			}
        		},function(response,status,headers,config){
        			selfScope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.CALENDAR_TASKS.url,"source":selfScope.instance});
        			selfScope.showCalendarLoader();
        		},"",jsonData);
        	});
        	
        	/**
        	 * Register or initialize
        	 */ 
        	scope.eventBus.removeEventListener(EventConstants.REGISTER_SCHEDULED_CALENDER_EVENTS);
        	scope.eventBus.addEventListener(EventConstants.REGISTER_SCHEDULED_CALENDER_EVENTS,function(eventType,payload){
        		initCalendarSettingsModal();
        		detachPlusMinusClickHandler();
        		attachPlusMinusClickHandler();
        		initCalendarSavedFilters();
        	});
        	
         }
    };
}]);
        
