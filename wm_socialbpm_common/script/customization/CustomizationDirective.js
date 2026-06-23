
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module('SBPM.bccustomization', []).directive('bccustomization',['PermissionService', 'GadgetService', 'SharedService', '$log','PartialsLoaderService','UtilService', function (PermissionService, GadgetService, SharedService, Log,PartialsLoaderService,UtilService) {
    return {
        restrict: 'E, A, C',
        link: function (scope, element, attrs, controller) {
        	scope.logger = Log.getInstance("bccustomization",SharedService.getLogLevel());
        	scope.gadgetService = GadgetService;
        	
        	var partialsLoaderService = PartialsLoaderService;
        	var utilService = UtilService;
        	scope.registerTaskInstanceCustomizationEvents = function(){
        	
        	attachChangeEventListener();
        	
        	scope.$on('QuickLinksTaskTypeLoaded', function() {
        		scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", "QuickLinksTaskTypeLoaded"));
        		scope.eventBus.fireEvent(EventConstants.INIT_QUICKLINKS_COLUMN_SELECTION);
        		scope.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED.replace("{0}", EventConstants.INIT_QUICKLINKS_COLUMN_SELECTION));
        	});
        	
    		scope.eventBus.addEventListener(EventConstants.INIT_QUICKLINKS_COLUMN_SELECTION,function(payload){
    			scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", EventConstants.INIT_QUICKLINKS_COLUMN_SELECTION));
				var selectedTaskTypeIDs = [];
    			scope.qlProcessTasksColumns = JSON.parse(scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.QUICK_LINKS_PROCESS_TASKS_COLUMNS));
    			var _keys = [];
    			if(scope.qlProcessTasksColumns && scope.qlProcessTasksColumns.constructor == Object){
    				_keys = Object.keys(scope.qlProcessTasksColumns);
    			}
    			for(var key in _keys){
					if(_keys.hasOwnProperty(key) && _keys[key]!="selectedColumns" && _keys[key] != "columnsNames"){
						selectedTaskTypeIDs.push(_keys[key]);
					}
				}
    			
    			var lastRow=element.find(".bc-repeat-container .bc-repeat-row").last();
				if(selectedTaskTypeIDs.length >0){
        			for(var i=0;i<selectedTaskTypeIDs.length;i++){
    					lastRow.find(".taskTypeSelection").val(selectedTaskTypeIDs[i]);
    					
    					// Need to handle 
    					
    					scope.eventBus.removeEventListener(EventConstants.INIT_QUICKLINKS_COLUMN_VALUES+"_" +selectedTaskTypeIDs[i]);
    					scope.eventBus.addEventListener(EventConstants.INIT_QUICKLINKS_COLUMN_VALUES+"_"+selectedTaskTypeIDs[i],function(eventType,selectedVal){
    						var selectedRow = jQuery(".bc-repeat-container .bc-repeat-row").has("[tasktypeid=" + selectedVal + "]");
    						selectedRow.find(".taskTypeSelectionCol1").val(scope.qlProcessTasksColumns[selectedVal][TASK_QUICKLINKS_CONSTANTS.FIRST_COLUMN]);
    						selectedRow.find(".taskTypeSelectionCol2").val(scope.qlProcessTasksColumns[selectedVal][TASK_QUICKLINKS_CONSTANTS.SECOND_COLUMN]);
    						selectedRow.find(".taskTypeSelectionCol3").val(scope.qlProcessTasksColumns[selectedVal][TASK_QUICKLINKS_CONSTANTS.THIRD_COLUMN]);
    					});
    					lastRow.find(".taskTypeSelection").val(selectedTaskTypeIDs[i]).trigger("change");
    					if(i+1 < selectedTaskTypeIDs.length){
    						lastRow.find(".bc-button-plus").trigger("click");
    					}
            		}
    			}else{
    				lastRow.find(".taskTypeSelection option:first").attr("selected","selected").attr("disabled","disabled");
    				var selectedValue = lastRow.find(".taskTypeSelection option:selected").val();
    				// triggering change event to get dynamic column list
    				lastRow.find(".taskTypeSelection").val(selectedValue).trigger("change");
    				scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", "CHANGE(in .taskTypeSelection)"));
    			}
    		});
        	
        	element.closest("#taskInstanceCustomizationModal").find(".apply-ql-column-customization").unbind("click").click(function(){
        		scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", "CLICK(in #taskInstanceCustomizationModal)"));
        		var currentElement = element;
        		var payLoad = {};

        		var qlCustomizationTable = currentElement.find(".ql-customization-table");
        		
        		var col1Status = qlCustomizationTable.find("#bc-ql-custom-col1").is(":checked");
        		var col2Status = qlCustomizationTable.find("#bc-ql-custom-col2").is(":checked");
        		var col3Status = qlCustomizationTable.find("#bc-ql-custom-col3").is(":checked");
        		
        		var col1Text = qlCustomizationTable.find("#bc-ql-custom-col1-text").val();
        		var col2Text = qlCustomizationTable.find("#bc-ql-custom-col2-text").val();
        		var col3Text = qlCustomizationTable.find("#bc-ql-custom-col3-text").val();
        		
        		qlCustomizationTable.find(".bc-repeat-row").each(function(){
        			var repeatRow = jQuery(this);
        			
        			var selectedTaskTypeId = repeatRow.find(".taskTypeSelection").attr("tasktypeid");
        			scope.logger.debug("selectedTaskTypeID="+selectedTaskTypeId);
        			if(utilService.isNull(selectedTaskTypeId)){
        				selectedTaskTypeId = repeatRow.find(".taskTypeSelection option[selected='selected']").val();
        			}
        			
        			var selectedColumn1 = repeatRow.find(".taskTypeSelectionCol1").val();
        			var selectedColumn2 = repeatRow.find(".taskTypeSelectionCol2").val();
        			var selectedColumn3 = repeatRow.find(".taskTypeSelectionCol3").val();
        			
        			payLoad[selectedTaskTypeId] = {};
        			
        			payLoad[selectedTaskTypeId] ["col1"] = selectedColumn1;
        			payLoad[selectedTaskTypeId] ["col2"] = selectedColumn2;
        			payLoad[selectedTaskTypeId] ["col3"] = selectedColumn3;
        			
        		});
        		
        		
        		payLoad["selectedColumns"] = {};
        		payLoad["columnsNames"] = {};
        		
        		payLoad["selectedColumns"]["col1"] = (col1Status == true) ? "enabled" : "disabled"; 
        		payLoad["selectedColumns"]["col2"] = (col2Status == true) ? "enabled" : "disabled"; 
        		payLoad["selectedColumns"]["col3"] = (col3Status == true) ? "enabled" : "disabled"; 
        		
        		payLoad["columnsNames"]["col1"] = col1Text;
        		payLoad["columnsNames"]["col2"] = col2Text;
        		payLoad["columnsNames"]["col3"] = col3Text;
        		
        		scope.sharedService.updateUserPreference(PREFERENCE_CONSTANTS.QUICK_LINKS_PROCESS_TASKS_COLUMNS, JSON.stringify(payLoad),PREFERENCE_CONSTANTS.SBP_COMMON_PREFERENCES,true);
    			scope.qlProcessTasksColumns = payLoad;
    			
    			partialsLoaderService.closeTaskInstanceCustomizationModal();
    			scope.eventBus.fireEvent(EventConstants.REFRESH_PROCESS_DETAILS_BOX);
    			scope.gadgetService.refreshDetailsPage('process');
    			
        	});
        	
        	element.find("#bc-ql-custom-col3").unbind("change").change(function(){
        		scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", "CHANGE(in #bc-ql-custom-col3)"));
        		scope.qlProcessTasksColumns["selectedColumns"]["col3"] = element.find("#bc-ql-custom-col3").is(":checked") ? 'enabled' : 'disabled';
        	});

        	
        	function attachChangeEventListener(){
        		scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","attachChangeEventListener"));
	        	element.find(".taskTypeSelection").unbind("change").change(function(){
	        		var currentSelection=jQuery(this);
	        		var selectedVal = currentSelection.val();
	        		var oldValue = currentSelection.find("option[selected='selected']").val();
	        		
	        		if(!selectedVal || selectedVal == null){
	        			selectedVal = oldValue;
	        		}
	        		
	        		if(selectedVal != oldValue){
		        		// Disable Selected Elements from the dropdown
		        		var repeatContainer = currentSelection.closest(".bc-repeat-container");
		        		//Enable the deselected value in all container
		        		repeatContainer.find(".taskTypeSelection option[value='" +oldValue + "']").removeAttr("disabled selected").attr("enabled","enabled");
		        		//Disable the selected value in all container
		        		repeatContainer.find(".taskTypeSelection option[value='"+selectedVal +"']").removeAttr("enabled").attr("disabled","disabled");
		        		//Set selected in current container
		        		currentSelection.find(":selected").attr("selected","selected");
		        		currentSelection.attr("tasktypeId",selectedVal);
		        		//Reset again after making changes
		        		currentSelection.val(selectedVal);
	        		}

	        		// Adding Listeners 
	        		scope.eventBus.removeEventListener(EventConstants.UPDATE_QUICKLINKS_COLUMN_SELECTION+"_"+selectedVal);
					scope.eventBus.addEventListener(EventConstants.UPDATE_QUICKLINKS_COLUMN_SELECTION +"_" +selectedVal,function(eventType,selectedVal){
						var repeatRow = element.find(".bc-repeat-row .taskTypeSelection option:selected[value='"+ selectedVal +"']").closest(".bc-repeat-row");
	    				var selection1 = repeatRow.find(".taskTypeSelectionCol1");
	    				var selection2 = repeatRow.find(".taskTypeSelectionCol2");
	    				var selection3 = repeatRow.find(".taskTypeSelectionCol3");
	    				
	    				selection1.empty();
	    				selection2.empty();
	    				selection3.empty();
	    				
	    				if(scope.QuickLinksTaskTypesColumnData && scope.QuickLinksTaskTypesColumnData.taskInfoColumns){
		    				for(var j=0;j<scope.QuickLinksTaskTypesColumnData.taskInfoColumns.length;j++){
		    					var term = scope.QuickLinksTaskTypesColumnData.taskInfoColumns[j];
		    					selection1.append('<option value=' + term.fieldValue + '>' + term.fieldName + '</option>');
		    					selection2.append('<option value=' + term.fieldValue + '>' + term.fieldName + '</option>');
		    					selection3.append('<option value=' + term.fieldValue + '>' + term.fieldName + '</option>');
		    				}
		    				selection1.val("customTaskID");
		    				selection2.val("taskTypeName");
		    				selection3.val("status");
	    				}
	    				
	    				if(scope.QuickLinksTaskTypesColumnData && scope.QuickLinksTaskTypesColumnData.businessDataColumns){
		    				for(var k=0;k<scope.QuickLinksTaskTypesColumnData.businessDataColumns.length;k++){
		    					var term = scope.QuickLinksTaskTypesColumnData.businessDataColumns[k];
		    					selection1.append('<option value="' + term.fieldValue + '">' + term.fieldName + '</option>');
		    					selection2.append('<option value="' + term.fieldValue + '">' + term.fieldName + '</option>');
		    					selection3.append('<option value="' + term.fieldValue + '">' + term.fieldName + '</option>');
		    				}
	    				}
	    				
	    				scope.eventBus.fireEvent(EventConstants.INIT_QUICKLINKS_COLUMN_VALUES+"_"+selectedVal,selectedVal);
					});
					
					scope.getAllColumnsForTask(selectedVal);
	        	});
	        	scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","attachChangeEventListener"));
        	}
        	
        	attachPlusMinusClickHandler();
        	
        	function detachPlusMinusClickHandler(){
        		scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","detachPlusMinusClickHandler"));
        		element.find(".bc-button-plus").unbind( "click" );
        		element.find(".bc-button-minus").unbind( "click" );
        		scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","detachPlusMinusClickHandler"));
        	}
        	
        	function attachPlusMinusClickHandler(){
        		scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","attachPlusMinusClickHandler"));
        		element.find(".bc-button-plus").unbind("click").click(function(){
        			
    			var selectedElement = jQuery(this);
    			var repeatRow = selectedElement.closest(".bc-repeat-row");
    			var repeatContainer = selectedElement.closest(".bc-repeat-container");
    			var lastElement = repeatContainer.find("tr").last();
    			
    			var dropDownEnabledElement=lastElement.find(".taskTypeSelection option:enabled");
				if(dropDownEnabledElement.length >0){
					
					var cloneElement = lastElement.clone();

					cloneElement.find(".taskTypeSelection").find("option:selected").attr("disabled","disabled").removeAttr("selected");
    				cloneElement.find(".taskTypeSelection option:enabled:first").attr({selected:"selected",enabled:"enabled"});
    				
    				
    				var selectedVal = cloneElement.find(".taskTypeSelection option:enabled:first").val();
    				repeatContainer.find(".taskTypeSelection option[value='" +selectedVal + "']").removeAttr("enabled").attr("disabled","disabled");
    				cloneElement.find(".taskTypeSelection").val(selectedVal);
    				cloneElement.find(".taskTypeSelection").attr("tasktypeId",selectedVal);
    				cloneElement.find(".taskTypeSelection").find("option:selected").attr("disabled","disabled");
    				// Append cloned Element
    				repeatContainer.append(cloneElement);
    				
    				if(cloneElement.find(".taskTypeSelection option:enabled").length <1){
    					repeatContainer.find(".bc-button-plus").css("visibility","hidden");
    				}else{
    					repeatContainer.find(".bc-button-plus").css("visibility","visible");
    				}
    				
    				detachPlusMinusClickHandler();
            		attachPlusMinusClickHandler();
            		attachChangeEventListener();
    				
            		cloneElement.find(".taskTypeSelection").val(selectedVal).trigger("change");
    				
    			}
				scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","attachPlusMinusClickHandler"));
			});
        	
        		
    		element.find(".bc-button-minus").unbind("click").click(function(){
    			scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", "CLICK(in .bc-button-minus)"));
    			var selectedElement = jQuery(this);
    			var repeatContainer = selectedElement.closest(".bc-repeat-container");
    			if(repeatContainer.children().length>1){
    				
    				var selectedElementRow=selectedElement.closest(".bc-repeat-row");
    				
					var deleteOptionVal = selectedElementRow.find(".taskTypeSelection :selected").val();
    				
					selectedElementRow.remove();
    				
					repeatContainer.find(".taskTypeSelection option[value='" +deleteOptionVal + "']").removeAttr("disabled").attr("enabled","enabled");
    					
    				
    				if(repeatContainer.find(".bc-repeat-row").last().find(".taskTypeSelection option:enabled").length >=1){
    					repeatContainer.find(".bc-button-plus").css("visibility","visible");
        			}
    			}
        	});
    		
    		element.closest("#taskInstanceCustomizationModal").find("#reset-ql-columns-customization").unbind("click").click(function(){
    			scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", "CLICK(in #taskInstanceCustomizationModal)"));
    			var repeatRows = element.find(".bc-repeat-container .bc-repeat-row");
    			
				for(var i=0;i<repeatRows.length -1;i++){
    				var firstRow=element.find(".bc-repeat-container .bc-repeat-row").first();
    				firstRow.find(".bc-button-minus").trigger("click");
    			}
				var firstRow=element.find(".bc-repeat-container .bc-repeat-row").first();
				firstRow.find(".taskTypeSelection").find("option:selected").removeAttr("selected").removeAttr("disabled");
				firstRow.find(".taskTypeSelection option:first").attr("selected","selected").attr("disabled","disabled");
				var selectedValue = firstRow.find(".taskTypeSelection option:selected").val();
				// triggering change event to get dynamic column list
				firstRow.find(".taskTypeSelection").val(selectedValue).trigger("change");
        	});
        	}
        }
        	
        scope.eventBus.fireEvent("TASK_INSTANCE_CUSTOMIZATION_EVENT_LOADED");	
      } 
    };
}]);
