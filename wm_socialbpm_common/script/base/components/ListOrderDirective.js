// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module('SBPM.listorder', ['SBPM.TLMService','SBPM.PermissionService','SBPM.EventBus'])
	.directive('listorder',['TLMService','PermissionService','EventBus','SharedService','PartialsLoaderService','CaseService','UtilService', function (TLMService,PermissionService, eventBus,SharedService,PartialsLoaderService,CaseService,UtilService) {
    return {
        restrict: 'E, A, C',
        link: function (scope, element, attrs, controller) {     
        	
        	
        	var uuid = element.closest("[uuid]").attr("uuid"); // remove this logic once set 'uuid-init-holder' class everywhere
        	
        	if(uuid == "{{uuid}}"){
        		uuid = element.closest(".uuid-init-holder").attr("uuid");
        	}
        	var selfScope = scope;
        	var sharedService = SharedService;
        	var partialsLoaderService = PartialsLoaderService;
        	var caseService = CaseService;
        	var utilService = UtilService;
        	if(element.closest(".plm-column-selections").length > 0){
            	eventBus.removeEventListener(EventConstants.SHOW_PLM_COLUMN_CONFIG);
            	eventBus.addEventListener(EventConstants.SHOW_PLM_COLUMN_CONFIG,function(eventType,processKey,scope){
            			var plmMaxLimitInterval = ""; 
            			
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
    		  	    	  
    			  	    jQuery('#plm-column-selections').modal({
    							backdrop : true,
    							keyboard : true,
    							show : true
    			   		});
    			  	    
    			  	    
    					var handleMaxLimit = function(){ // returns true if it is with in a limit, else false
    	        			var maxPLMColumnsAllowed = sharedService.getListManagementMaxColumns(PREFERENCE_CONSTANTS.PROCESS_LIST_MANAGEMENT_MAX_COLUMNS);
    	        			var configColumnModal = element.closest(".plm-column-selections");
    	        			var selectedElements = configColumnModal.find(".list-group").find("input:checked");
            				var plmMaxLimitHolder = configColumnModal.find(".plm-max-limit-holder");
            				
            				if(selectedElements.length >= maxPLMColumnsAllowed){
            					configColumnModal.find(".list-group").find("input:not(:checked)").prop("disabled",true);
            					plmMaxLimitHolder.removeClass("hide");
            					plmMaxLimitInterval = setInterval(function blinker() {
            						plmMaxLimitHolder.fadeOut(500);
            						plmMaxLimitHolder.fadeIn(500);
            					}, 1000);
            					return false;
            				}else{
            					clearInterval(plmMaxLimitInterval);
            					plmMaxLimitHolder.addClass("hide");
            					configColumnModal.find(".list-group").find("input:not(:checked)").prop("disabled",false);
            					return true;
            				}
    	        		};
    	        		
    	        		handleMaxLimit();// Check the Limit for the first time
    	        		
    	        		// check the limit for each selection
    	        		element.closest("#plm-column-selections").find(".plm-columns input").unbind("click").click(function(){
            				handleMaxLimit();
            			});
    	        		
    			  	    // clear the unsaved data on close
    				  	element.closest(".modal").on('hidden.bs.modal', function(e){ 
    					        jQuery(this).find(".list-group input:checked:not([checked=checked])").each(function(){ //clear the checked check box on cancel
    					        	jQuery(this).prop("checked",false);
    					        });
    					        
    					        jQuery(this).find(".list-group input[checked=checked]:not(:checked)").each(function(){ // clear the unchecked check box on cancel
    					        	jQuery(this).prop("checked",true);
    					        });
    					        
    	      			});
    				  	
    				  	// select all the columns
    				  	element.closest(".plm-column-selections").find("#plm-column-selections-select-all").unbind("click").click(function(){
            				jQuery(this).closest(".plm-column-selections").find(".list-group-item input:not(:disabled)").each(function(){
            					if(handleMaxLimit()){
            						jQuery(this).prop("checked",true)
            					}else{
            						return;
            					}
            				});
            			});
            			
    				  	// deselect all the columns
            			element.closest(".plm-column-selections").find("#plm-column-selections-deselect-all").unbind("click").click(function(){
            				jQuery(this).closest(".plm-column-selections").find(".list-group-item input:not(:disabled)").each(function(){
            					jQuery(this).prop("checked",false);
            				});
            				handleMaxLimit();
            			});
    			  	     
    					element.closest(".plm-column-selections").find("#apply-plm-column-selections").unbind("click").click(function(){		
    						var columnSelections = new Array();
    						var businessDataColumnSelections = new Array();
    						element.find(":checkbox:checked").each(function(){
    								if(jQuery(this).attr("elementval")){
    									columnSelections.push(jQuery(this).attr("elementval"));
    								}
    						});
    						
    						var eventObjectList = [];
    						eventObjectList.push({"name":EventConstants.REFRESH_CB,"payload":"","context":PLMSourceConstants.PLM_PROCESSTYPE}); // Update WHN workstream
    						eventObjectList.push({"name":EventConstants.PLM_LOADED + "_" + selfScope.uuid,"payload":selfScope.plmGridRows}); // Update Gadget WorkStream or instance list management
    						
    						// In case of IPE, addEventListener in their controller and pass the event name in the eventObjectList along with the payload/context if necessary.
    						sharedService.savePLMColumnSelections(unique(columnSelections),eventObjectList);
    						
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

        	
        
        	if(element.closest("#tlm-column-selections").length>0){
        		eventBus.removeEventListener(EventConstants.SHOW_TLM_COLUMN_CONFIG + "_" + uuid);
	        	eventBus.addEventListener(EventConstants.SHOW_TLM_COLUMN_CONFIG + "_" + uuid,function(eventType,taskTypeId,scope){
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
							var source = element.closest("#tlm-column-selections").attr("source");
							
							var eventObjectList = [];
							
							if(source == TLMSourceConstants.TLM_PROCESS_INSTANCES){  // Fix for SBP-782 (Issue-3)
								eventObjectList.push({"name":EventConstants.LOAD_TLM_FOR_PLM,"payload":taskTypeId,"context":source});
							}else{
								eventObjectList.push({"name":EventConstants.LOAD_TASK_INSTANCES,"payload":taskTypeId,"context":source});
							}
							sharedService.saveTLMColumnSelections(taskTypeId,unique(columnSelections),unique(businessDataColumnSelections),eventObjectList);
							
							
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
        	
        	if(attrs.type==LIST_MANAGEMENT_CONSTANT.CLM_TABLE){
        		eventBus.removeEventListener(EventConstants.SHOW_CLM_COLUMN_CONFIG);
        		eventBus.addEventListener(EventConstants.SHOW_CLM_COLUMN_CONFIG,function(eventType,caseTypeId,scope){
	            	    // Fix for SBP-1216
	        			scope.$on('clmcolumnsloaded', function(){
				    		var element = scope.uuid?jQuery('#list-group-clm'+scope.uuid):jQuery('#list-group-clm');//depends on jQuery sortable plugin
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
					    });    				    	
            			  
            	    	//adding dependencies
            			scope.caseService = CaseService;
            			scope.selectedCaseTypeId = utilService.isEmpty(scope.selectedCaseTypeId)?scope.selectedCaseTypeId:caseTypeId;
            			scope.applyConfigureColumns = function(event){
            				var columnSelections = new Array();
            				//depends on jquery sortable plugin
    						jQuery(event.target).closest('.clm-configure-columns-modal').find(":checkbox:checked").each(function(){
    								if(jQuery(this).attr("elementval")){
    									columnSelections.push(jQuery(this).attr("elementval"));
    								}
    						});
    						var uniqueColumns = unique(columnSelections);
    						
    						if(!utilService.isEmpty(scope.config.params)){
    							//update gadget with columns
        						scope.config.params.selectedColumns = uniqueColumns;
    						} else {//fix for whn
    							scope.selectedViewColumns =  uniqueColumns;
    						}
    						
    						//save columns in preferences
    						saveCLMColumnSelections(uniqueColumns);
    						partialsLoaderService.closeCaseConfigureColumnModal();
    						
    						function unique(list){
    						  var result = [];
    						  angular.forEach(list, function(value) {
    						    if(list.indexOf(value)>=0){
    						    	result.push(value);
    						    }
    						  });
    						  return result;
    						}
    					
    						function saveCLMColumnSelections(columnSelections){
	    						//Keep Status and CaseID as first two columns
	    						var index = columnSelections.indexOf("CASE_NUMBER");
	    						if(index > -1){
	    							columnSelections.splice(index,1);
	    						}
	    						columnSelections.unshift("CASE_NUMBER");
	    						var index = columnSelections.indexOf("STATUS");
	    						if(index > -1){
	    							columnSelections.splice(index,1);
	    						}
	    						columnSelections.unshift("STATUS");			
	    						var clmDefaultViewColumns = new Object();
	    						clmDefaultViewColumns[scope.selectedCaseTypeId] = columnSelections;
	    						var clmViewColumns = new Object();
	    						try {
	    							clmViewColumns = JSON.parse(sharedService.userPreferences["clmDefaultViewColumns"]);
	    						} catch(InvalidJsonException){
	    							//catch when no preferences are set
	    							console.log("InvalidJsonException:"+InvalidJsonException);
	    						}
	    						clmViewColumns[scope.selectedCaseTypeId] = clmDefaultViewColumns[scope.selectedCaseTypeId];
    							sharedService.userPreferences["clmDefaultViewColumns"] = JSON.stringify(clmViewColumns);
    							sharedService.updatePreferences(function(){
	    							caseService.setCLMSelectedColumns(scope.selectedCaseTypeId,clmDefaultViewColumns[scope.selectedCaseTypeId]);
	    							eventBus.fireEvent(EventConstants.LOAD_CASE_INSTANCES+"_"+scope.uuid,scope.selectedCaseTypeId,CLMSourceConstants.CLM_CASETYPE);
	    							
	    							//for whn classic view
	    							eventBus.fireEvent(EventConstants.LOAD_CASE_INSTANCES,scope.selectedCaseTypeId,CLMSourceConstants.CLM_CASETYPE);
	    						});
    						};
            			};
            			
            			/**
            			 * Close the column configuration modal
            			 */
            			scope.cancelConfigureColumn = function(){
            				partialsLoaderService.closeCaseConfigureColumnModal();
            			};
            			partialsLoaderService.launchCaseConfigureColumns(scope);
            		});
        	}
        	
        	

        	if(scope.uuid){
             	eventBus.removeEventListener(EventConstants.SHOW_LM_COLUMN_CONFIG + '_' + scope.uuid);
            	eventBus.addEventListener(EventConstants.SHOW_LM_COLUMN_CONFIG + '_' + scope.uuid,function(eventType,taskTypeId,scope){
            		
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
            		if(taskTypeId == scope.config.params.typeId){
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
         			
         			jQuery('#lm-inbox-column-selections-' + scope.uuid + '-'+ scope.config.params.type).modal({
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
         			
         			
         			element.closest('#lm-inbox-column-selections-' + scope.uuid + '-'+ scope.config.params.type).find("#apply-column-selections").unbind("click").click(function(){		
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
    						var source = element.closest('#lm-inbox-column-selections-' + scope.uuid + '-'+ scope.config.params.type).attr("source");
    						
    						var eventObjectList = [];
    						eventObjectList.push({"name":EventConstants.REFRESH_TLM + "_" + selfScope.uuid,"payload":JSON.parse(selfScope.taskGridKeylinkRows)});
    						sharedService.saveTLMColumnSelections(selfScope.config.params.typeId,unique(columnSelections),unique(businessDataColumnSelections),eventObjectList);
    						
    					function unique(list) {
    						  var result = [];
    						  jQuery.each(list, function(i, e) {
    						    if (jQuery.inArray(e, result) == -1) result.push(e);
    						  });
    						  return result;
    						}
    						
    					});
            		}
         
            	});
        	}
   
        	
        	
        }
    };
}]);
