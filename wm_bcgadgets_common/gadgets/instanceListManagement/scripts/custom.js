// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.


'use strict';
//Add your angular modules/services/directives here

instanceListManagement_0EC66CE8_FFD7_1033_8C36_1_module.directive('lmlistorder',['EventBus', 'SharedService', function (eventBus, SharedService) {
return {
    restrict: 'E, A, C',
    link: function (scope, element, attrs, controller) {     
    	
    	var sharedService = SharedService;
    	var selfScope = scope;
    	
    	if(element.closest("#tlm-column-selections").length>0){
    		eventBus.removeEventListener(EventConstants.LOAD_ILM_CONFIG_COLUMNS);
        	eventBus.addEventListener(EventConstants.LOAD_ILM_CONFIG_COLUMNS,function(eventType){
        		var tlmMaxLimitInterval = ""; 
        		
        		var handleMaxLimit = function(){ // returns true if it is with in a limit, else false
        			var maxTLMColumnsAllowed = sharedService.getListManagementMaxColumns(PREFERENCE_CONSTANTS.TASK_LIST_MANAGEMENT_MAX_COLUMNS);
        			var configColumnModal = element.closest(".tlm-column-selections");
        			var selectedElements = configColumnModal.find(".list-group").find("input:checked");
    				var tlmMaxLimitHolder = configColumnModal.find(".tlm-max-limit-holder");
    				
    				if(selectedElements.length >= maxTLMColumnsAllowed){
    					configColumnModal.find(".list-group").find("input:not(:checked)").prop("disabled",true);
    					tlmMaxLimitHolder.removeClass("hide");
    					tlmMaxLimitInterval = setInterval(function blinker() {
    						tlmMaxLimitHolder.fadeOut(500);
    						tlmMaxLimitHolder.fadeIn(500);
    					}, 1000);
    					return false;
    				}else{
    					clearInterval(tlmMaxLimitInterval);
    					tlmMaxLimitHolder.addClass("hide");
    					configColumnModal.find(".list-group").find("input:not(:checked)").prop("disabled",false);
    					return true;
    				}
        		};
        		
        	    // Fix for SBP-782 (Issue-3)
        			//element.sortable();
        			  element.sortable({
        	    		   cursor:'move',
        	    		   update: function(event, ui) {
        	    			   //TODO: Reorder the keylinks
        	    		   },
        	    		   helper: "clone",
        	    		   forcePlaceholderSize: true,
        	    		   placeholder: 'sortable-placeholder'
        	    	  });
        	    	  element.on( "sortstart", function( event, ui ) {
        	    		  var children = ui.item.children();
        	    		  children.hide();
        	    	  });
        	    	  element.on( "sortstop", function( event, ui ) {
        	    		  var children = ui.item.children();
        	    		  children.show();
        	    	  });
        			
        			jQuery('#tlm-column-selections').modal({
						backdrop : true,
						keyboard : true,
						show : true
	       			});
        			
        			handleMaxLimit();// Check the Limit for the first time
        			
        			element.closest(".modal").on('hidden.bs.modal', function(e){ 
				        jQuery(this).find(".list-group input:checked:not([checked=checked])").each(function(){ //clear the checked check box on cancel
				        	jQuery(this).prop("checked",false);
				        });
				        
				        jQuery(this).find(".list-group input[checked=checked]:not(:checked)").each(function(){ // clear the unchecked check box on cancel
				        	jQuery(this).prop("checked",true);
				        });
				        
        			});
        			
        			element.closest("#tlm-column-selections").find(".tlm-columns input").unbind("click").click(function(){
        				handleMaxLimit();
        			});
        			
        			element.closest(".tlm-column-selections").find("#tlm-column-selections-select-all").unbind("click").click(function(){
        				jQuery(this).closest(".tlm-column-selections").find(".list-group-item input:not(:disabled)").each(function(){
        					if(handleMaxLimit()){
        						jQuery(this).prop("checked",true)
        					}else{
        						return;
        					}
        				});
        			});
        			
        			element.closest(".tlm-column-selections").find("#tlm-column-selections-deselect-all").unbind("click").click(function(){
        				jQuery(this).closest(".tlm-column-selections").find(".list-group-item input:not(:disabled)").each(function(){
        					jQuery(this).prop("checked",false);
        				});
        				handleMaxLimit();
        			});
        			
        			
        			element.closest("#tlm-column-selections").find("#apply-column-selections").unbind("click").click(function(){	
						var columnSelections = new Array();
						var businessDataColumnSelections = new Array();
						
						element.find(":checkbox:checked").each(function(){
								if(jQuery(this).attr("elementval")){
									columnSelections.push(jQuery(this).attr("elementval"));
								}
								if(jQuery(this).attr("businessDataElementVal")){
									businessDataColumnSelections.push(jQuery(this).attr("businessDataElementVal"));
								}
						});
						
						var uuid = element.closest("#tlm-column-selections").attr("uuid");
						
						var payload = { "columnSelections":columnSelections,
										"businessDataColumnSelections":businessDataColumnSelections
						}
						var config = sharedService.getIlmConfig(uuid);
						config.params.selectedColumns = angular.copy(payload.columnSelections);
						config.params.businessSelectedColumns=angular.copy(payload.businessDataColumnSelections);
						
						config.getNonSelectedColumns(config);
						config.getBusinessDataColumnsForLM(config);
						
					//	lMSettingsService.saveTLMColumnSelections(unique(columnSelections),unique(businessDataColumnSelections));
						eventBus.fireEvent(EventConstants.SAVE_ILM_CONFIG_COLUMNS+'_'+uuid, payload);
						
						
					function unique(list) {
						  var result = [];
						  jQuery.each(list, function(i, e) {
						    if (jQuery.inArray(e, result) == -1) result.push(e);
						  });
						  return result;
						}
						
					});
        			

        	});
    	};
    	
    	
    	if(scope.uuid){
    			eventBus.removeEventListener(EventConstants.LOAD_ILM_VIEW_CONFIG_COLUMNS + '_' + scope.uuid);
    			eventBus.addEventListener(EventConstants.LOAD_ILM_VIEW_CONFIG_COLUMNS + '_' + scope.uuid,function(eventType){
            		
            		var tlmMaxLimitInterval = ""; 
            		
            		var handleMaxLimit = function(){ // returns true if it is with in a limit, else false
	        			var maxTLMColumnsAllowed = sharedService.getListManagementMaxColumns(PREFERENCE_CONSTANTS.TASK_LIST_MANAGEMENT_MAX_COLUMNS);
	        			var configColumnModal = element.closest(".tlm-column-selections");
	        			var selectedElements = configColumnModal.find(".list-group").find("input:checked");
        				var tlmMaxLimitHolder = configColumnModal.find(".tlm-max-limit-holder");
        				
        				if(selectedElements.length >= maxTLMColumnsAllowed){
        					configColumnModal.find(".list-group").find("input:not(:checked)").prop("disabled",true);
        					tlmMaxLimitHolder.removeClass("hide");
        					tlmMaxLimitInterval = setInterval(function blinker() {
        						tlmMaxLimitHolder.fadeOut(500);
        						tlmMaxLimitHolder.fadeIn(500);
        					}, 1000);
        					return false;
        				}else{
        					clearInterval(tlmMaxLimitInterval);
        					tlmMaxLimitHolder.addClass("hide");
        					configColumnModal.find(".list-group").find("input:not(:checked)").prop("disabled",false);
        					return true;
        				}
	        		};
	        		
	        		
            	    // Fix for SBP-782 (Issue-3)
            			//element.sortable();

            			element.sortable({
         	    		   cursor:'move',
         	    		   update: function(event, ui) {
         	    			   //TODO: Reorder the keylinks
         	    		   },
         	    		   helper: "clone",
         	    		   forcePlaceholderSize: true,
         	    		   placeholder: 'sortable-placeholder'
         	    	  });
         	    	  element.on( "sortstart", function( event, ui ) {
         	    		  var children = ui.item.children();
         	    		  children.hide();
         	    	  });
         	    	  element.on( "sortstop", function( event, ui ) {
         	    		  var children = ui.item.children();
         	    		  children.show();
         	    	  });
         			
         			jQuery('#lm-column-selections-' + scope.uuid).modal({
    						backdrop : true,
    						keyboard : true,
    						show : true
    	       		});
         			
         			handleMaxLimit(); // Handle the max limit when it launching for the first time
         			
         			
         			// Handling max-limit on selection of checkbox
         			element.closest(".tlm-column-selections").find(".tlm-columns input").unbind("click").click(function(){
        				handleMaxLimit();
        			});
         			
         			
         			element.closest(".tlm-column-selections").find("#tlm-column-selections-select-all").unbind("click").click(function(){
        				jQuery(this).closest(".tlm-column-selections").find(".list-group-item input:not(:disabled)").each(function(){
        					if(handleMaxLimit()){
        						jQuery(this).prop("checked",true);
        					}else{
        						return;
        					}
        				});
        			});
        			
        			element.closest(".tlm-column-selections").find("#tlm-column-selections-deselect-all").unbind("click").click(function(){
        				jQuery(this).closest(".tlm-column-selections").find(".list-group-item input:not(:disabled)").each(function(){
        					jQuery(this).prop("checked",false);
        				});
        				handleMaxLimit();
        			});
        			
					element.closest(".modal").on('hidden.bs.modal', function(e){ 
					        jQuery(this).find(".list-group input:checked:not([checked=checked])").each(function(){ //clear the checked check box on cancel
					        	jQuery(this).prop("checked",false);
					        });
					        
					        jQuery(this).find(".list-group input[checked=checked]:not(:checked)").each(function(){ //clear the unchecked check box on cancel
					        	jQuery(this).prop("checked",true);
					        });
					});
         			
         			
         			element.closest("#lm-column-selections-" + scope.uuid).find("#apply-column-selections").unbind("click").click(function(){		
    						var columnSelections = new Array();
    						var businessDataColumnSelections = new Array();
    						element.find(":checkbox:checked").each(function(){
    								if(jQuery(this).attr("elementval")){
    									columnSelections.push(jQuery(this).attr("elementval"));
    								}
    								if(jQuery(this).attr("businessDataElementVal")){
    									businessDataColumnSelections.push(jQuery(this).attr("businessDataElementVal"));
    								}
    						});

    						var payload = { "columnSelections":columnSelections,
											"businessDataColumnSelections":businessDataColumnSelections
    										}

    			/*			var eventObjectList = [];
    						eventObjectList.push({"name":EventConstants.REFRESH_TLM + "_" + selfScope.uuid,"payload":JSON.parse(selfScope.taskGridKeylinkRows)});*/
				//	lMSettingsService.saveTLMColumnSelections(unique(columnSelections),unique(businessDataColumnSelections));
    						//var uuid = element.closest("#tlm-column-selections").attr("uuid");
    						
    						eventBus.fireEvent(EventConstants.SAVE_ILM_CONFIG_COLUMNS+ "_" + selfScope.uuid, payload);
    						eventBus.fireEvent(EventConstants.REFRESH_TLM + "_" + selfScope.uuid, JSON.parse(selfScope.taskGridKeylinkRows));
    						
    					function unique(list) {
    						  var result = [];
    						  jQuery.each(list, function(i, e) {
    						    if (jQuery.inArray(e, result) == -1) result.push(e);
    						  });
    						  return result;
    						}
    						
    					});
         
            	});
        	}
    	
    	
   	  
    }
};
}]);
