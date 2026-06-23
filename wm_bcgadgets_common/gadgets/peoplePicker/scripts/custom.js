// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.


'use strict';
//Add your angular modules/services/directives here


peoplePicker_75E0C2F4_9CFC_1034_AAEB_1_module.directive('onfinishrender', function ($timeout) {
	return {
		restrict: 'A',
		link: function (scope, element, attr) {
			if (scope.$last === true) {
				$timeout(function () {
					scope.$emit(attr.onfinishrender);
				});
			}	
		}
	}
});

peoplePicker_75E0C2F4_9CFC_1034_AAEB_1_module.directive('peoplepicker',['RestServiceProvider','EventBus','UtilService','$compile',function(RestClient,EventBus,UtilService,$compile){
	return {
		restrict: 'E,A,C',
		
		link : function($scope,element,attrs,controller){
			
			var DEFAULT_PAGE_NUMBER = 1;
			var DEFAULT_PAGE_SIZE = 10;
			
			if($scope.config && $scope.config.params && $scope.config.params.pageSize){
				DEFAULT_PAGE_SIZE = parseInt($scope.config.params.pageSize);
			}
			
			var DISABLE_BUTTON = false;
			var ENABLE_BUTTON = true;
			var currentPageNumber = DEFAULT_PAGE_NUMBER;
			var currentPageSize = DEFAULT_PAGE_SIZE;
			var peoplePickerScope = $scope;
			var utilService = UtilService;
			var localElement = element;
			var eventBus = EventBus;
			var restClient = RestClient;
			var keyPressed = false;
			var timmer;
			var textToSearch="";
			
			peoplePickerScope.paginationLocked = false;
			
			peoplePickerScope.$on('searchResultLoaded',function(){
				peoplePickerScope.eventBus.fireEvent(peoplePickerScope.EVENTS.PEOPLE_PICKER_SEARCH);
			});
			
			/**
			 * Resets current page numbers
			 */
			var resetPageNumbers = function(){
				currentPageNumber = DEFAULT_PAGE_NUMBER;
				currentPageSize = DEFAULT_PAGE_SIZE;
			};
			
			/**
			 * Toggles Add button enable/disable
			 */
			var toggleAddButton = function(isDisable){
				if(isDisable){
					localElement.find(".move-selected-item").addClass("bc-button-disabled");
				}else{
					localElement.find(".move-selected-item").removeClass("bc-button-disabled");
				}
			};
			
			/**
			 * Toggles Remove button enable/disable
			 */
			var toggleRemoveButton = function(isDisable){
				if(isDisable){
					localElement.find(".remove-selected-item").addClass("bc-button-disabled");
				}else{
					localElement.find(".remove-selected-item").removeClass("bc-button-disabled");
				}
			};
			
			/**
			 * Validate the Add button status
			 * 
			 * To enable add button 
			 * For Multi Select - user should select at-least one from the list
			 * For Single Select - user should select exactly one from the list. 
			 */
			var validateAddButtonStatus = function(){
				// For multi-select || single select 
				if( (!utilService.isFalse(peoplePickerScope.config.params.multiselect) && localElement.find(".search-result-holder input:checked").length > 0) 
						|| (utilService.isFalse(peoplePickerScope.config.params.multiselect) && localElement.find(".search-result-holder input:checked").length == 1 )){
					toggleAddButton(DISABLE_BUTTON);
				}else{
					toggleAddButton(ENABLE_BUTTON);
				}
			};
			
			/**
			 * Validate the Remove button status
			 * 
			 * To enable remove button 
			 * For Multi Select - user should select at-least one from the list
			 * For Single Select - user should select exactly one from the list. 
			 */
			var validateRemoveButtonStatus = function(){
				// For multi-select || single select 
				if( (!utilService.isFalse(peoplePickerScope.config.params.multiselect) && localElement.find(".selected-search-result-holder input:checked").length > 0) 
						|| (utilService.isFalse(peoplePickerScope.config.params.multiselect) && localElement.find(".selected-search-result-holder input:checked").length == 1 )){
					toggleRemoveButton(DISABLE_BUTTON);
				}else{
					toggleRemoveButton(ENABLE_BUTTON);
				}
			};
			
			/**
			 * Validate Enforce Non selection in search results.
			 * If any of the element is selected and then disable remaining elements.
			 */
			var validateEnforceNonSelection = function(excludeElement){
				if(utilService.isFalse(peoplePickerScope.config.params.multiselect)){
					if(localElement.find(".search-result-holder input:checked").length >= 1 || localElement.find(".selected-search-result-holder input").length > 0){
						toggleEnforceNonselection(DISABLE_BUTTON,excludeElement);
					}else{
						toggleEnforceNonselection(ENABLE_BUTTON);
					}
				}
			};
			
			/**
			 * Disable checkbox element
			 */
			
			var toggleEnforceNonselection = function(toggleState,excludeElement){
				if(!toggleState){
					localElement.find(".search-result-holder .result-row").each(function(){
						var currentElement = jQuery(this);
						if(currentElement.find("input:checked").length == 0){
							currentElement.addClass("item-disable");
						}
					});
				}else{
					localElement.find(".search-result-holder .result-row").each(function(){
						jQuery(this).removeClass("item-disable");
					});
				}
			};
			
			/**
			 * cache the CheckBox selection status
			 */
			
			var cacheSelectionStatus = function(selectedValue){
				var searchResultHolderSelectedList = [];
				var selectedSearchResultHolderSelectedList = [];
				
				jQuery(".search-result-holder .result-row").find("input").each(function(e){
					if(jQuery(this).is(":checked")){
						searchResultHolderSelectedList.push(jQuery(this).val());
					}
				});
				
				jQuery(".selected-search-result-holder .selected-result-row").find("input").each(function(e){
					if(jQuery(this).is(":checked")){
						selectedSearchResultHolderSelectedList.push(jQuery(this).val());
					}
				});

				
				if(!peoplePickerScope.peoplePickerService.cachedQuery[selectedValue]){
					peoplePickerScope.peoplePickerService.cachedQuery[selectedValue] = {}; // for the first time.
				}
				peoplePickerScope.peoplePickerService.cachedQuery[selectedValue].searchResultHolderSelectedList = searchResultHolderSelectedList;
				peoplePickerScope.peoplePickerService.cachedQuery[selectedValue].selectedSearchResultHolderSelectedList = selectedSearchResultHolderSelectedList;
					
			};
			
			/**
			 * update the cached selection box status 
			 */
			
			var updateCachedSelectionStatus = function(selectedValue){
				if(peoplePickerScope.peoplePickerService.cachedQuery[selectedValue] && 
						peoplePickerScope.peoplePickerService.cachedQuery[selectedValue].searchResultHolderSelectedList &&
						peoplePickerScope.peoplePickerService.cachedQuery[selectedValue].searchResultHolderSelectedList.length > 0){
					var selectedList = peoplePickerScope.peoplePickerService.cachedQuery[selectedValue].searchResultHolderSelectedList; 
					jQuery(".search-result-holder .result-row").find("input").each(function(e){
						if(selectedList.indexOf(jQuery(this).val()) > -1){
							this.checked= true;
						}
					});
				}
				
				if(peoplePickerScope.peoplePickerService.cachedQuery[selectedValue] && 
						peoplePickerScope.peoplePickerService.cachedQuery[selectedValue].selectedSearchResultHolderSelectedList &&
						peoplePickerScope.peoplePickerService.cachedQuery[selectedValue].selectedSearchResultHolderSelectedList.length > 0){
					var selectedList = peoplePickerScope.peoplePickerService.cachedQuery[selectedValue].selectedSearchResultHolderSelectedList; 
					jQuery(".selected-search-result-holder .selected-result-row").find("input").each(function(e){
						if(selectedList.indexOf(jQuery(this).val()) > -1){
							this.checked= true;
						}
					});
				}
			};
			
			peoplePickerScope.cacheSelectionStatus = cacheSelectionStatus;
			
			/**
			 * Search for Users/ Groups /Roles
			 */
			element.find(".peoplepickerSearchText").keypress(function(event){
				var searchBoxElement = jQuery(this);
				textToSearch = searchBoxElement.val();
				keyPressed = true; // set the keypressed flag to true
				
				if(event.which ==13){ // On pressing the enter key search query fires immediately.
					resetPageNumbers();
					peoplePickerScope.searchPrincipals(peoplePickerScope.selectedDirectory.dbID,textToSearch,peoplePickerScope.selectedPicklist,DEFAULT_PAGE_NUMBER,DEFAULT_PAGE_SIZE);
					peoplePickerScope.clearTimer(); // clear the timer once it's executed.
				}else{
					if(textToSearch && textToSearch.length >=3){ // Execute the search only if the user type 3 or more characters. 
						keyPressed = false; // clear the flag 
						timmer = setTimeout(function(){
							if(keyPressed == false){ // If the flag is cleared after the delay execute the search else user is still typing wait for the delay again.
								resetPageNumbers();
								peoplePickerScope.searchPrincipals(peoplePickerScope.selectedDirectory.dbID,textToSearch,peoplePickerScope.selectedPicklist,DEFAULT_PAGE_NUMBER,DEFAULT_PAGE_SIZE);
								peoplePickerScope.clearTimer(); // clear the timer once it's executed.
							}
						},3000);
					}
				}
		
			});
			
			/**
			 * Clears the local timer
			 */
			peoplePickerScope.clearTimer = function(){
				clearTimeout(timmer);
			};
			
			/**
			 * Show more results
			 */
			peoplePickerScope.showMore = function(){
				currentPageNumber += 1;
				peoplePickerScope.paginationLocked = true;
				peoplePickerScope.searchPrincipals(peoplePickerScope.selectedDirectory.dbID,textToSearch,peoplePickerScope.selectedPicklist,currentPageNumber,currentPageSize,true);
			};
			
			peoplePickerScope.eventBus.addEventListener(peoplePickerScope.EVENTS.PEOPLE_PICKER_SEARCH,function(eventType,payload){
				
				var searchResultHolder = localElement.find(".search-result-holder");
				
				/**
				 * Select all change event
				 */
				localElement.find(".select-all-btn-search").change(function(){
					if(jQuery(this).is(":checked")){ // select all the users list
						localElement.find(".search-result-holder input").each(function(){
							this.checked = true;
						});
					}else{ // deselect all the users list
						localElement.find(".search-result-holder input").each(function(){
							this.checked = false;
						});
					}
					validateAddButtonStatus(); // validate the status of the add button.
				});
				
				/**
				 * Remove all change event
				 */
				localElement.find(".select-all-btn-remove").change(function(){
					if(jQuery(this).is(":checked")){ // select all the users list from remove list
						localElement.find(".selected-search-result-holder input").each(function(){
							this.checked = true;
						});
					}else{ // deselect all the users list
						localElement.find(".selected-search-result-holder input").each(function(){
							this.checked = false;
						});
					}
					validateRemoveButtonStatus(); // validate the status of the remove button.
				});
				
				
				/**
				 * Enable / disable the Add button based on the checkbox change event.
				 */
				localElement.find(".search-result-holder input").change(function(e){
						validateAddButtonStatus();
						validateEnforceNonSelection(jQuery(this).closest(".result-row"));
				});
				
				
				/**
				 * Enable /disable the remove button based on the checkbox change event
				 */
				localElement.find(".selected-search-result-holder input").change(function(){
					validateRemoveButtonStatus();
				});
				
				/**
				 * Dbl click on the row, removes an item from search result and appends the removed item to selected results.
				 */
				localElement.find(".search-result-holder .result-row").dblclick(function(){
					var clickedElement = jQuery(this);
					clickedElement.closest(".result-row").find("input").prop("checked",true).trigger("change");
					clickedElement.closest(".people-picker-search-result-panel").find(".move-selected-item").trigger("click");
				});
				
				/**
				 * Dbl click on the row, removes an item from selected result and appends the removed item to search results.
				 */
				localElement.find(".selected-search-result-holder .selected-result-row").dblclick(function(){
					var clickedElement = jQuery(this);
					clickedElement.closest(".selected-result-row").find("input").prop("checked",true).trigger("change");
					clickedElement.closest(".people-picker-search-result-panel").find(".remove-selected-item").trigger("click");
				});
				
				/**
				 * Enable / disable the Add button based on the checkbox selection.
				 */
				if(localElement.find(".search-result-holder input:checked").length > 0 ){
					peoplePickerScope.disableAddButton = false;
				}else{
					peoplePickerScope.disableAddButton = true;
				}
				
				/**
				 * Add the selected item.
				 */
				peoplePickerScope.moveSelectedItem = function(){
					var selectedList = [];
					localElement.find(".search-result-holder input:checked").each(function(){
						selectedList.push(jQuery(this).attr("value"));
					});
					// enable all disabled elements
					validateEnforceNonSelection();
					
					var originalList = peoplePickerScope.principalSearchList;
					//peoplePickerScope.selectedPrincipalSearchList = [];
					if(!peoplePickerScope.selectedPrincipalSearchList){
						peoplePickerScope.selectedPrincipalSearchList = [];
	    			}
					for(var i=0;i<selectedList.length;i++){
						var elementToSearch = selectedList[i];
						for(var j=0;j<originalList.length;j++){
							if (peoplePickerScope.selectedPicklist == peoplePickerScope.PEOPLE_PICKER_CONSTANTS.SELECTED_PICKLIST_USER){
								if(originalList[j].userID == elementToSearch){
									peoplePickerScope.selectedPrincipalSearchList.push(peoplePickerScope.principalSearchList.splice(j,1)[0]); // remove from original list and added to selected list
								}
							}else if(peoplePickerScope.selectedPicklist == peoplePickerScope.PEOPLE_PICKER_CONSTANTS.SELECTED_PICKLIST_GROUP){
								if(originalList[j].groupName == elementToSearch){
									peoplePickerScope.selectedPrincipalSearchList.push(peoplePickerScope.principalSearchList.splice(j,1)[0]); // remove from original list and added to selected list
								}
							}else if(peoplePickerScope.selectedPicklist == peoplePickerScope.PEOPLE_PICKER_CONSTANTS.SELECTED_PICKLIST_ROLE){
								if(originalList[j].roleName == elementToSearch){
									peoplePickerScope.selectedPrincipalSearchList.push(peoplePickerScope.principalSearchList.splice(j,1)[0]); // remove from original list and added to selected list
								}
							}
						}
					}
				};
				
				/**
				 * Remove the selected item.
				 */
				
				peoplePickerScope.removeSelectedItem = function(){
					var selectedList = [];
					localElement.find(".selected-search-result-holder input:checked").each(function(){
						selectedList.push(jQuery(this).attr("value"));
					});
					
					var originalList = peoplePickerScope.selectedPrincipalSearchList;
					
					for(var i=0;i<selectedList.length;i++){
						var elementToSearch = selectedList[i];
						for(var j=0;j<originalList.length;j++){
							if (peoplePickerScope.selectedPicklist == peoplePickerScope.PEOPLE_PICKER_CONSTANTS.SELECTED_PICKLIST_USER){
								if(originalList[j].userID == elementToSearch){
									peoplePickerScope.principalSearchList.push(peoplePickerScope.selectedPrincipalSearchList.splice(j,1)[0]); // remove from original list and added to selected list
								}
							}else if(peoplePickerScope.selectedPicklist == peoplePickerScope.PEOPLE_PICKER_CONSTANTS.SELECTED_PICKLIST_GROUP){
								if(originalList[j].groupName == elementToSearch){
									peoplePickerScope.principalSearchList.push(peoplePickerScope.selectedPrincipalSearchList.splice(j,1)[0]); // remove from original list and added to selected list
								}
							}else if(peoplePickerScope.selectedPicklist == peoplePickerScope.PEOPLE_PICKER_CONSTANTS.SELECTED_PICKLIST_ROLE){
								if(originalList[j].roleName == elementToSearch){
									peoplePickerScope.principalSearchList.push(peoplePickerScope.selectedPrincipalSearchList.splice(j,1)[0]); // remove from original list and added to selected list
								}
							}
						}
					}
				};
				
				updateCachedSelectionStatus(peoplePickerScope.selectedPicklist);
				validateAddButtonStatus();
				validateRemoveButtonStatus();
				validateEnforceNonSelection();
				
			}); // End of Event listener
			
		
		}
	}
}]);
