// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

instanceListManagement_0EC66CE8_FFD7_1033_8C36_1_module.directive('lmsearch',['PermissionService','EventBus','UtilService','$compile','SharedService','$log','PeoplePickerService', 
                                                        function(PermissionService, EventBus,UtilService,$compile,SharedService,$log,PeoplePickerService){
	return {
		restrict : 'E,A,C',
		
		link : function($scope,element,attrs,controller){
			
			/*Local Method Starts */
			
			var selfScope = $scope;
			selfScope.$compile = $compile;
			var utilService = UtilService;
			var sharedService = SharedService;
			var peoplePickerService = PeoplePickerService;
			var log = $log;
			var logger = log.getInstance("LMSearchDirective", sharedService.getLogLevel()); 
			
			var checkSearchType = function(searchValue,searchElement){
				logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","checkSearchType()"));
				logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchValue").replace("{1}",JSON.stringify(searchValue)));
				
				if(searchValue !=  PlaceholderConstants.CUSTOM_SEARCH_PLACEHOLDER){ // Basic Search
					logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchValue").replace("{1}",JSON.stringify(searchValue)));
					logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Invoke Basic Search"));
					invokeBasicSearch(searchValue);
					if(searchValue.trim().length <= 0 ){
						logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Search value is Empty"));
						$scope.clearTLMSearchBox($scope.config.params.typeId,true,source, searchElement);	
						$scope.lmService.clearTLMSearchQuery($scope.config.params.typeId,$scope.source);
					}
				}else{
					// custom Search
				}
				logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","checkSearchType()"));
			}
			
			var invokeBasicSearch = function(searchValue){
				logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","invokeBasicSearch()"));
				logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchValue").replace("{1}",JSON.stringify(searchValue)));
				
				var defaultParams;
				logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "type").replace("{1}",JSON.stringify($scope.config.params.type)));
				switch($scope.config.params.type){
				case LIST_MANAGEMENT_CONSTANT.TLM_TABLE:
					defaultParams = angular.copy($scope.lmService.getDefaultQuery("TLM_TASKTYPE"));
					$scope.config.params.pathParam = defaultParams.pathParam;
					break;
				case LIST_MANAGEMENT_CONSTANT.TLM_INBOX:
				case LIST_MANAGEMENT_CONSTANT.INBOX:
					if( $scope.config.params.typeId == LIST_MANAGEMENT_CONSTANT.DEFAULT_INBOX){
						defaultParams = angular.copy($scope.lmService.getDefaultQuery(LIST_MANAGEMENT_CONSTANT.MY_INBOX));
						$scope.config.params.pathParam = [$scope.config.params.typeId,$scope.lmService.getSelectedSavedSearchInGadget($scope.config.params.uuid)]; // Search based on the selected saved search from filter
					} else if($scope.config.params.type == LIST_MANAGEMENT_CONSTANT.INBOX && $scope.config.params.typeId != LIST_MANAGEMENT_CONSTANT.DEFAULT_INBOX){
						defaultParams = angular.copy($scope.lmService.getDefaultQuery(LIST_MANAGEMENT_CONSTANT.TASK_INBOX));
						$scope.config.params.pathParam = [$scope.config.params.typeId,$scope.lmService.getSelectedSavedSearchInGadget($scope.config.params.uuid)];
					}
					$scope.lmService.setTLMPaginationCache(LIST_MANAGEMENT_CONSTANT.TLM_INBOX, 1, 10);
					break;
				}
				
				logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "defaultParams").replace("{1}",JSON.stringify(defaultParams)));

				$scope.config.params.dataURL = defaultParams.dataURL;
				$scope.config.params.pagination = defaultParams.pagination;
				$scope.config.params.showLMHeader = defaultParams.showLMHeader;
				$scope.config.params.additionalProperties.postData = defaultParams.additionalProperties.postData;
				
				$scope.config.params.additionalProperties.postData["searchInbox"] = $scope.utilService.isTrue($scope.config.params.showOnlyMyTask);
				
				if(!isEmptyValue(searchValue)){
					logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Search value is Empty"));
					$scope.config.params.additionalProperties.postData.keyword = searchValue;
					$scope.config.params.additionalProperties.postData.taskTypeId= $scope.config.params.typeId;
					if($scope.config.params.type == LIST_MANAGEMENT_CONSTANT.TLM_TABLE && utilService.isTrue($scope.config.params.showCompletedTaskInKeywordSearch)){
						defaultParams.additionalProperties.postData.searchTerms.pop(); // remove the search term of - exclude completed task. 
					}
				}else{
					logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Delete the keyword from post data"));
					deleteKey($scope.config.params.additionalProperties.postData,'keyword');
				}
				logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Call getTableData()"));
				$scope.getTableData($scope.config.params);
				logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","invokeBasicSearch()"));
			}
			
			var generateSavedSearchDetails = function(savedSearchResponse,uuid, dropdownElement){
				logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","generateSavedSearchDetails()"));
				logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchResponse").replace("{1}",JSON.stringify(savedSearchResponse)));
				
        		if(savedSearchResponse && savedSearchResponse.savedSearchInput && uuid){
        			/*
        			 * If only one Saved Search then push it to Array.
        			 *   
        			 */
        			if( $scope.utilService.getType( savedSearchResponse.savedSearchInput) != $scope.utilService.DATATYPE_CONSTANTS.ARRAY){
        				var elem = savedSearchResponse.savedSearchInput;
        				savedSearchResponse.savedSearchInput=null;
        				savedSearchResponse.savedSearchInput=new Array();
        				savedSearchResponse.savedSearchInput[0]=elem
        			}
        			
        			var selectedSavedSearchId = dropdownElement.val();
        			if(selectedSavedSearchId == "This Week"){
        				logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "This week tasks Id modification"));
        				selectedSavedSearchId = "This Week's Tasks";
        			}
        			/*
        			 * Fetching  Saved-Search properties 
        			 */
        			var savedSearchInput = savedSearchResponse.savedSearchInput;
        			for(var i=0;i<savedSearchInput.length;i++){
        				/*
        				 * Generate Search term only for the selected saved-search
        				 */
        				if(selectedSavedSearchId ==savedSearchInput[i].ID){
        					var searchTerms;
        					/*
        					 * If only one Search-Term then push it to Array
        					 */
        					if(savedSearchInput[i].searchTerms.constructor == Object){
        						logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Convert Object type to Array"));
        						searchTerms = [];
        						searchTerms.push(savedSearchInput[i].searchTerms);
        					}else{
        						searchTerms = savedSearchInput[i].searchTerms;
        					}
        					/*
        					 * Saved-Search drop-down container 
        					 */
        					var existingSavedSearchContainer= dropdownElement.closest(".saved-search-body").find("#existing-saved-searh-details-container-"+uuid);
        					
        					logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "existingSavedSearchContainer").replace("{1}",JSON.stringify(existingSavedSearchContainer)));
        					
        					/*
        					 * Each TaskType holds its taskTypeId as SearchTerm for internal purpose, hide it from user perspective
        					 */
        					if(searchTerms.length >0 || (searchTerms.termName != "taskTypeID")){
        						/*
        						 * Clear the hidden 'show details' container   
        						 */
								existingSavedSearchContainer.find(".saved-search-container .criteria .lm-saved-search-minus-icon").trigger("click");
								
        						for(var j=0;j<searchTerms.length;j++){
            						var term = searchTerms[j];
            						if(term.termName != "taskTypeID"){
            							/*
        								 * Appending new search-term field if not the first time
        								 */
            							if(j>0){
            								logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Appending new search-term field if not the first time"));
            								existingSavedSearchContainer.find(".saved-search-container .criteria .lm-saved-search-plus-icon").last().trigger("click");
            							}
            							/*
            							 * Change the appropriate search Term
            							 */
            							var valueToChange = term.termName;
            							logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Change the appropriate search Term"));
            							logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "valueToChange").replace("{1}",JSON.stringify(valueToChange)));
            							
            							if(term.termName == "expirationDateRange"){
            								valueToChange = "expireDate";
            							}else if(term.termName == "createdDateRange"){
            								valueToChange = "createdDate";
            							}else if(term.termName == "acceptedByCurrentUser"){
            								valueToChange = "acceptedByList";
            								term.termName = "acceptedByList";
            								term.termType="principal";
            								term.termValue = selfScope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CUURENT_USER_ID);
            							}
            							if(existingSavedSearchContainer.find(".criteria-combo-box").last().val() != term.termName){
            								var businessDataValue = existingSavedSearchContainer.find(".criteria-combo-box").last().find("option[termName='" +term.termName + "']").val();
            								if(businessDataValue && businessDataValue.length>0){
            									valueToChange = businessDataValue;
            								}
            								//fix for SBP-2320, change saved search field only if it is not same as the earlier field
            								if(existingSavedSearchContainer.find(".criteria-combo-box").last().val() != valueToChange){
            									existingSavedSearchContainer.find(".criteria-combo-box").last().val(valueToChange).trigger("change");
            								}
										}
            							/*
            							 * Append the search term value in case of People picker
            							 */
            							if(term.termType == "principal"){
            								logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Append the search term value for People picker"));
            								var select = existingSavedSearchContainer.find(".criteriaValue."+term.termName).last().children().first();
            								select.find("option").remove();
            								if(Array.isArray(term.termValue)){
            									for(var k=0;k<term.termValue.length;k++){
            										select.append('<option value=' + term.termValue[k] + '>' + term.termValue[k] + '</option>');
            									}
            								}else {
            									select.append('<option value=' + term.termValue + '>' + term.termValue + '</option>');
            								}
            							}else{
            								// Change the respected search-value
            								logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Change the search-value to : " + term.termValue));
            								existingSavedSearchContainer.find(".criteriaValue."+valueToChange).last().children().first().val(term.termValue);
            							}
            						}
            					}
        					}
        				}
        			}
        		}
        		logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","generateSavedSearchDetails()"));
        	};

			/*Local Method ends */
			
			
			$scope.$watch(function () {
	  			  return [attrs.uuid];
	        	}, function(){
	        		if(attrs.uuid && attrs.uuid.length>0){
	        			if(typeof EventBus._listeners[EventConstants.LOAD_SAVED_SEARCH_DETAILS+"-"+attrs.uuid]=="undefined"){
	        				logger.debug(LOGGER_CONSTANTS.EVENT_REGISTERED.replace("{0}", EventConstants.LOAD_SAVED_SEARCH_DETAILS+"-"+attrs.uuid))
	        				
	        				EventBus.addEventListener(EventConstants.LOAD_SAVED_SEARCH_DETAILS+"-"+attrs.uuid,function(eventType,savedSearchResponse,selectedUUID, element){
	        					logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.LOAD_SAVED_SEARCH_DETAILS+"-"+attrs.uuid)); 
	        					logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "savedSearchResponse").replace("{1}",JSON.stringify(savedSearchResponse)));
	        					logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "selectedUUID").replace("{1}",JSON.stringify(selectedUUID)));
	        					logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "element").replace("{1}",JSON.stringify(element)));
	    	    				generateSavedSearchDetails(savedSearchResponse,selectedUUID, element);
	    	    				$scope.isSavedSearchSelected(selectedUUID, element);
	    	            	});
	        			}
		        		
	        		}
	  			}, true);
			
			element.find(".search-icon-basic").on('click',function(){
				logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CLICK_EVENT).replace("{1}","search-icon-basic"));
				var searchValue = element.find(".search-text-lm").val();
				logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchValue").replace("{1}",JSON.stringify(searchValue)));
				checkSearchType(searchValue,element.find(".search-text-lm"));
			});
			
			element.find(".search-text-lm").on('keypress',function(event){
				if(event.which == 13){
					logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.KEYPRESS_EVENT).replace("{1}","search-text-lm"));
					// update the UI and scope variables and do rest call to update the view 
					var searchValue = jQuery(this).val().trim();
					logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchValue").replace("{1}",JSON.stringify(searchValue)));
					checkSearchType(searchValue,jQuery(this));
				}
			});
			
			function updateSavedSearchDetails(response,uuid, source, typeName, element){
				logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateSavedSearchDetails()"));
				logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "response").replace("{1}",JSON.stringify(response)));
				logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",JSON.stringify(uuid)));
				logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
				logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "typeName").replace("{1}",JSON.stringify(typeName)));
				logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "element").replace("{1}",JSON.stringify(element)));
				logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateSavedSearchDetails()"));
				
				logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.LOAD_SAVED_SEARCH_DETAILS+"-"+uuid).replace("{1}",JSON.stringify(response)));
        		EventBus.fireEvent(EventConstants.LOAD_SAVED_SEARCH_DETAILS+"-"+uuid, response,uuid, element);
        	}
			
			if(element.hasClass("lm-saved-search-dropdown")){
				element.unbind("change").change(function(){
					logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CHANGE_EVENT).replace("{1}","lm-saved-search-dropdown"));
	        		var selectedUUID = jQuery(this).attr("uuid");
	        		var source = jQuery(this).attr("source");
	        		var taskTypeId = jQuery(this).attr("taskTypeId");
	        		var request = $scope.requestFrom;
	        		var taskTypeName = jQuery(this).attr("taskTypeName");
	        		
	        		logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "selectedUUID").replace("{1}",JSON.stringify(selectedUUID)));
	        		logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
	        		logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
	        		logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "request").replace("{1}",JSON.stringify(request)));
	        		logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeName").replace("{1}",JSON.stringify(taskTypeName)));
	        		
	        		logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "About to call getSavedSearchesPerTask()"));
	        		$scope.getSavedSearchesPerTask(taskTypeId,updateSavedSearchDetails,selectedUUID,jQuery(this).attr("source"), taskTypeName, element);
	        	});
			}
			
			if(element.hasClass("lm-custom-search-dd-caret")){
				element.unbind("click").on("click",function(){
					logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CLICK_EVENT).replace("{1}", "lm-custom-search-dd-caret"));
	        		var element = jQuery(this);
	        		var uuid = jQuery(this).attr("uuid");
	        		if(jQuery("#show-detail-" + uuid).text() == MessageConstants.HIDE_DETAILS)
	        			jQuery("#show-detail-" + uuid).trigger("click");

	        		$scope.eventBus.fireEvent(EventConstants.LM_CUSTOM_SEARCH_CARET_CLICK_EVENT +"_"+uuid,element);
	        		if(element.hasClass("tlm-search-filter")){
	        			logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Toggling 'tlm-search-filter-panel'"));
	        			element.closest(".lm-container").find(".tlm-search-filter-panel").slideToggle("fast");
	        		}else{
	        			logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Toggling 'tlm-search'"));
	        			element.closest(".lm-container").find('.tlm-search').slideToggle("fast");
	        		}
	        	});
			}
			
			if(element.hasClass("lm-saved-search-dropdown")){
				element.closest("#tlm-search-panel-" + $scope.uuid).find(".saved-search-cancel").each(function(){
					jQuery(this).unbind("click").on("click",function(){
						logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CLICK_EVENT).replace("{1}","saved-search-cancel"));
						logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Toggling 'tlm-search'"));
		        		jQuery(this).closest(".lm-container").find('.tlm-search').slideToggle("fast");
		        		// Cancel should just close the dialog. should not clear the search box.
		        		//$scope.clearTLMSearch($scope.config.params.typeId,true,'TLM_TASKTYPE', null, jQuery(this)); 
		        	});
				})
			}

			if(element.hasClass("new-saved-search-container")){
				element.find(".saved-search-cancel").each(function(){
					jQuery(this).unbind("click").on("click",function(){
						logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CLICK_EVENT).replace("{1}","saved-search-cancel"));
						logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Toggling 'tlm-search'"));
		        		jQuery(this).closest(".lm-container").find('.tlm-search').slideToggle("fast");
		        		// Cancel should just close the dialog. should not clear the search box.
		        		// $scope.clearTLMSearch($scope.config.params.typeId,true,'TLM_TASKTYPE', null, jQuery(this));
		        	});
				})
			}
			
			if(element.hasClass("tlm-search-filter-panel")){
				element.find(".search-filter-cancel").unbind("click").bind("click", function(){
					logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CLICK_EVENT).replace("{1}","search-filter-cancel"));
					logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Toggling 'tlm-search-filter-panel'"));
					jQuery(this).closest(".lm-container").find('.tlm-search-filter-panel').slideToggle("fast");
				})
			}
			
			if(element.hasClass("lm-saved-search-dropdown")){
				element.closest("#tlm-search-panel-" + $scope.uuid).find(".search-icon-whn-custom").unbind("click").on("click",function(){
					
					logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CLICK_EVENT).replace("{1}","search-icon-whn-custom"));
					
	        		var container = jQuery(this).closest(".lm-container");
	    			container.find(".search-clear-icon-whn-basic").hide();
	    			
	    			var searchIconBasic = container.find(".search-icon-whn-basic");
	    			if(!searchIconBasic.hasClass("disable-events")){
	    				searchIconBasic.addClass("disable-events");
	    			}
	        		var searchBoxElement = jQuery(this).closest(".lm-container").find(".search-text-lm");
	    			searchBoxElement.val(PlaceholderConstants.CUSTOM_SEARCH_PLACEHOLDER);
	    			searchBoxElement.attr("placeholder",PlaceholderConstants.CUSTOM_SEARCH_PLACEHOLDER);
	    			
	    			var searchPanel=jQuery(this).closest(".tlm-search");
	    			if(searchPanel && searchPanel.length>0){
	    				logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Toggling 'tlm-search'"));
	    				searchPanel.slideToggle("fast");
	    			}else{
	    				logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Toggling 'tlm-search-filter-panel'"));
	    				jQuery(this).closest(".tlm-search-filter-panel").slideToggle("fast");
	    			}
	    			
	    			
	    			var uuid = jQuery(this).attr("uuid");
	    			
	    				// Unsaved Search
	    				$scope.executeTLMSearch(jQuery(this).attr("tasktypeid"),true,jQuery(this).attr("source"));
	    			//}
	    			
	    			
	        	});
			}
			
			if(element.hasClass("lm-saved-search-dropdown")){
				element.closest(".existing-saved-search-container").find(".existing-saved-search").unbind("click").on("click",function(){
					logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CLICK_EVENT).replace("{1}","existing-saved-search"));
					
	        		var container = jQuery(this).closest(".lm-container");
	    			container.find(".search-clear-icon-whn-basic").hide();
	    			
	    			var searchIconBasic = container.find(".search-icon-whn-basic");
	    			if(!searchIconBasic.hasClass("disable-events")){
	    				searchIconBasic.addClass("disable-events");
	    			}
	    			
	    			var searchBoxElement = jQuery(this).closest(".lm-container").find(".search-text-lm");
	    			searchBoxElement.val(PlaceholderConstants.CUSTOM_SEARCH_PLACEHOLDER);
	    			searchBoxElement.attr("placeholder",PlaceholderConstants.CUSTOM_SEARCH_PLACEHOLDER);
	    			jQuery(this).closest(".tlm-search").slideToggle("fast");
	    			
	    			//var clearElement = container.find(".tlm-close");
	    			
	    			//clearElement.addClass("tlm-clear-custom");
	    			
	    			var uuid = jQuery(this).attr("uuid");
	    			var source = container.attr("type") == LIST_MANAGEMENT_CONSTANT.INBOX ?  "TLM_INBOX" : "TLM_TASKTYPE";
	    			
	    			$scope.executeSavedSearch(uuid,jQuery(this).attr("tasktypeid"),jQuery(this).attr("isCustomSearch"),source, null, null, jQuery(this));
	    			
	        	});
			}
        	       	
        	attachPeoplePickerEvent();
        	function attachPeoplePickerEvent(){
        		
        		logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","attachPeoplePickerEvent()"));
        		
        		jQuery(".browsePeoplePicker").unbind("click").click(function(){
        			logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CLICK_EVENT).replace("{1}","browsePeoplePicker"));

        			var clickedElement = jQuery(this);
        			
        			var varArgs = {"showOnlyUsers":false};
        			
        			if(clickedElement.hasClass("acceptedByBrowse")){
        				varArgs.showOnlyUsers = true;
        			}
            		var browsePeoplePickerCallBack = function(){
            			logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","browsePeoplePickerCallBack()"));
            			
            			CAF.model("jsf:defaultForm:peoplePickerDialog:applyButton").addActionCompleteListener(function(){
    	        		
            			/* Fetching Selected List */
    	        			var assignedToList = jQuery("#selectedHidden").val();
    	        			var peoplePickerContainer  = clickedElement.closest(".whn-peoplepicker");
    	        			peoplePickerContainer.find("select option").remove();
    	        			assignedToList.split(',').each(function(element){
    	        					var val = element;
    	        					logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "val").replace("{1}",JSON.stringify(val)));
    	        					peoplePickerContainer.find("select").append("<option value='" +val + "' selected=selected>" + val + "</option>");
    	        			});
    	        			

            			});
            			logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","browsePeoplePickerCallBack()"));
            		};	
            		
            		if(sharedService.getUserPreferenceByName("peoplePickerClassicView") == "true" || sharedService.getUserPreferenceByName("peoplePickerClassicView") == true){
            			peoplePickerService.launchBCPeoplePicker(selfScope.peoplePickerTemplateURL,null,peoplePickerService.PEOPLE_PICKER_TYPE_CONSTANT.CALLBACK,selfScope,"TLM_SEARCH",function(selectedList){
            				var peoplePickerContainer  = clickedElement.closest(".whn-peoplepicker");
    	        			peoplePickerContainer.find("select option").remove();
    	        			for(var i=0;i<selectedList.length;i++){
    	        				peoplePickerContainer.find("select").append("<option value='" +selectedList[i] + "' selected=selected>" + selectedList[i] + "</option>");
    	        			}
            			},PARAM_CONSTANTS.EMPTY,varArgs);
            		}else{
            			selfScope.gadgetService.launchPeoplePicker(selfScope,null,browsePeoplePickerCallBack,"TLM_SEARCH");
            		}
            	});
        		logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","attachPeoplePickerEvent()"));
        	}
        	
        	jQuery(document).mouseup(function (e){
			    var container = jQuery(".tlm-search:visible");
			    logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.MOUSEUP_EVENT).replace("{1}","Document"));
			    
			    if(CAF.model("jsf:defaultForm:peoplePickerDialog")!=null&&!CAF.model("jsf:defaultForm:peoplePickerDialog").isVisible()){
    			    if (!container.is(e.target) // if the target of the click isn't the container...
    			        && container.has(e.target).length === 0 && e.target.id!="tlm-search"){ // ... nor a descendant of the container
    			    	
    			    	if(container.is(":visible")){
    			    		var tlmContainer = jQuery(".tlm-search:visible").closest(".lm-container");
    			    		var dropDownElement = tlmContainer.find(".lm-custom-search");
    			    		if(dropDownElement.hasClass("caret-custom-up")){
    		        			dropDownElement.removeClass("caret-custom-up");
    		        			dropDownElement.addClass("caret-custom-down");
    		        		}
    			    		//container.slideUp("fast");
    			    	}
    			    }
			    }
    	});
        	
        	var availableSearchOptions=["taskId","taskName","priority","status"];
        	
        	logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "availableSearchOptions").replace("{1}",JSON.stringify(availableSearchOptions)));
        	
        	if(element.parent().hasClass("saved-search-container")){
        		attachPlusMinusClickHandler(element);
        		attachSearchTypeEvents(element.parent());
        	}
        	
        	function detachPlusMinusClickHandler(elementToHandle){
        		logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","detachPlusMinusClickHandler()"));
        		logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "elementToHandle").replace("{1}",JSON.stringify(elementToHandle)));
        		
        		if(elementToHandle){
        			element = elementToHandle;
        		}        		
        		
        		element.closest(".saved-search-container").find(".lm-saved-search-plus-icon").unbind( "click" );
        		element.closest(".saved-search-container").find(".lm-saved-search-minus-icon").unbind( "click" );
        		logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","detachPlusMinusClickHandler()"));
        	}
        	
        	function attachPlusMinusClickHandler(elementToHandle){
        		logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","attachPlusMinusClickHandler()"));
        		logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "elementToHandle").replace("{1}",JSON.stringify(elementToHandle)));
        		
        		if(elementToHandle){
        			var element = elementToHandle;
        		}
        		attachPeoplePickerEvent();
        		element.closest(".saved-search-container").find(".lm-saved-search-plus-icon").unbind("click").click(function(){    		
            		//Cloning the first element appending to the html
        			
        			logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CLICK_EVENT).replace("{1}","lm-saved-search-plus-icon"));
        			var selectedElement = jQuery(this);
        			var container = selectedElement.closest(".saved-search-container");
        			var allElements= container.find(".criteria");
        			var lastElement = container.find(".criteria").last();
        			
        			var caseElement=lastElement.closest(".criteria").find(".case-new-saved-search");
        			
					if ( (caseElement.length < 1 && lastElement.find(".criteria-combo-box option:enabled").length > 1) || 
						 (caseElement.length > 0 && lastElement.find(".criteria-combo-box option:disabled").length < 3)) {
        				
        				var cloneElement = lastElement.clone();
        				cloneElement.find(".criteria-combo-box").find("option:selected").attr("disabled","disabled").removeAttr("selected");
        				cloneElement.find(".criteria-combo-box option:enabled:first").attr({selected:"selected",enabled:"enabled"});
        				
        				var selectedVal = cloneElement.find(".criteria-combo-box option:enabled:first").val();
        				allElements.find(".criteria-combo-box option[value='" +selectedVal + "']").removeAttr("enabled").attr("disabled","disabled");
        				
        				cloneElement.find(".criteriaValue").hide();
        				var findClass = "." + selectedVal;
        				cloneElement.find(findClass).show();
        				
        				// Append cloned Element
        				container.append(cloneElement.wrap('<p>').parent().html());

        			
        				
        				if((caseElement.length < 1 && lastElement.find(".criteria-combo-box option:enabled").length <=1) || 
        				   (caseElement.length > 0 && lastElement.find(".criteria-combo-box option:disabled").length >=3)){
         					container.find(".criteria .lm-saved-search-plus-icon").css("visibility","hidden");
         				}else{
         					container.find(".criteria .lm-saved-search-plus-icon").css("visibility","visible");
         				}

        				//show hide elements appropriately
        				container.children().last().find(".text-search").show();
        				container.children().last().find(".status-combo").hide();
        				container.children().last().find(".priority-combo").hide();
        			}else{
        			}
        			//
        			
					logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "DetachPlusMinusHandler"));
            		detachPlusMinusClickHandler(selectedElement);
            		logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "AttachPlusMinusHandler"));
            		attachPlusMinusClickHandler(selectedElement);
            		logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","attachPlusMinusClickHandler()"));
            		
            	});
        		
        		element.closest(".saved-search-container").find(".lm-saved-search-minus-icon").unbind("click").click(function(){  
        			
        			logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CLICK_EVENT).replace("{1}","lm-saved-search-minus-icon"));
        			
        			var selectedElement = jQuery(this);
        			var container = selectedElement.closest(".saved-search-container");
        			if(container.children().length>1){	
        				
        				logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Selected Container length > 1"));
        				var deleteOptionVal = selectedElement.closest(".criteria").find(".criteria-combo-box :selected").val();
        				
        				logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "deleteOptionVal").replace("{1}",JSON.stringify(deleteOptionVal)));
        				selectedElement.closest(".criteria").remove();
        				
        				var allElements= container.find(".criteria");
        				allElements.find(".criteria-combo-box option[value='" +deleteOptionVal + "']").removeAttr("disabled").attr("enabled","enabled");
        					
        				
        				if(container.find(".criteria").last().find(".criteria-combo-box option").length >=2){
        					container.find(".criteria .lm-saved-search-plus-icon").css("visibility","visible");
            			}
        			}
            	});
        		
        		logger.debug(LOGGER_CONSTANTS.MESSAGE.replace("{0}", "Attach Search Type Events"));
        		attachSearchTypeEvents(elementToHandle);
        		
        	}
        	
        	function attachSearchTypeEvents(elementToHandle){
        		logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","attachSearchTypeEvents()"));
        		logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "elementToHandle").replace("{1}",JSON.stringify(elementToHandle)));
        		
        		elementToHandle.closest(".saved-search-container").find(".criteria-combo-box").unbind("change").change(function(){
        			
        			logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CHANGE_EVENT).replace("{1}","criteria-combo-box"));
        			
        			var selectedElement = jQuery(this);
        			var oldValue = jQuery(this).find("option[selected='selected']").val();
        			var newValue = jQuery(this).val();
        			
        			
        			var allElements= elementToHandle.find(".criteria");
    				allElements.find(".criteria-combo-box option[value='" +oldValue + "']").removeAttr("disabled").attr("enabled","enabled");
    				allElements.find(".criteria-combo-box option[value='" +newValue + "']").removeAttr("enabled").attr("disabled","disabled");
    				
    				
    				
    				selectedElement.find("[selected=selected]").removeAttr("selected");
    				selectedElement.find(":selected").attr("selected","selected");
    				selectedElement.find("option[value='" + newValue + "']").removeAttr("disabled").attr("enabled","enabled");
        			
    				selectedElement.closest(".criteria").find(".criteriaValue").hide();
        			var findClass = "."+newValue;
        			selectedElement.closest(".criteria").find(findClass).show();
        			
        		});
        		logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","attachSearchTypeEvents()"));
        	};
        	
        	if(element.hasClass("lm-saved-search-dropdown")){
        		var source = "";
        		if($scope.config.params.type == "inbox"){
        			source = TLMSourceConstants.TLM_INBOX;
        		}else{
        			source = TLMSourceConstants.TLM_TASKTYPE;
        		}
        		$scope.getSavedSearchesPerTask($scope.config.params.typeId, $scope.savedSearchUpdateCallback, $scope.uuid, source, $scope.config.params.typeName, element);
        	}
        	
        	if(element.hasClass("lm-saved-search-dropdown")){
        		element.closest(".existing-saved-search-container").find(".saved-search-delete").unbind("click").bind("click", function(){
        			logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CLICK_EVENT).replace("{1}","saved-search-delete"));
        			$scope.deleteSavedSearch(selfScope.sharedService.i18n.SBPCORI1023,$scope.config.params.typeId,$scope.uuid, jQuery(this).closest(".existing-saved-search-container").find(".lm-saved-search-dropdown"));
        		});
        	}
        	
        	if(element.hasClass("lm-saved-search-dropdown")){
        		element.closest(".existing-saved-search-container").find(".saved-search-update").unbind("click").bind("click", function(){
        			logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CLICK_EVENT).replace("{1}","saved-search-update"));
        			$scope.updateSavedSearch($scope.uuid,"TLM_TASKTYPE", jQuery(this).closest(".existing-saved-search-container").find(".lm-saved-search-dropdown"));
        		});
        	}
        	
        	if(element.hasClass("new-saved-search-container")){
        		element.find(".saved-search-save").unbind("click").bind("click", function(){
        			logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CLICK_EVENT).replace("{1}","saved-search-save"));
        			$scope.launchCreateSaveSearchDialog($scope.savedSearchOkCallback,$scope.savedSearchCancelCallback,$scope.config.params.typeId,$scope.uuid,'',"TLM_TASKTYPE", jQuery(this))
        		});
        	}
        	
        	
        	if(element.hasClass("new-saved-search-container")){
				element.find(".search-icon-whn-custom").unbind("click").on("click",function(){
					logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_SOURCE.replace("{0}", LOGGER_CONSTANTS.CLICK_EVENT).replace("{1}","search-icon-whn-custom"));
	        		var container = jQuery(this).closest(".lm-container");
	    			container.find(".search-clear-icon-whn-basic").hide();
	    			
	    			var searchIconBasic = container.find(".search-icon-whn-basic");
	    			if(!searchIconBasic.hasClass("disable-events")){
	    				searchIconBasic.addClass("disable-events");
	    			}
	        		var searchBoxElement = jQuery(this).closest(".lm-container").find(".search-text-lm");
	    			searchBoxElement.val(PlaceholderConstants.CUSTOM_SEARCH_PLACEHOLDER);
	    			searchBoxElement.attr("placeholder",PlaceholderConstants.CUSTOM_SEARCH_PLACEHOLDER);
	    			
	    			var searchPanel=jQuery(this).closest(".tlm-search");
	    			if(searchPanel && searchPanel.length>0){
	    				searchPanel.slideToggle("fast");
	    			}else{
	    				jQuery(this).closest(".tlm-search-filter-panel").slideToggle("fast");
	    			}
	    			
	    			
	    			var uuid = jQuery(this).attr("uuid");
	    			
	    				// Unsaved Search
	    				$scope.executeTLMSearch(jQuery(this).attr("tasktypeid"),true,jQuery(this).attr("source"), null, null, jQuery(this).closest(".new-saved-search-container"));
	    			//}
	    			
	    			
	        	});
			}
			
		}
	}
}]);