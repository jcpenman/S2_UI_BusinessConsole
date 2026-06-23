// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

angular.module('SBPM.plmsearch', []).directive('plmsearch',
		[ 'PermissionService','PartialsLoaderService', function(PermissionService,PartialsLoaderService) {
			return {
				restrict : 'E, A, C',

				link : function(scope, element, attrs, controller) {
					
					var localScope = scope;
					var localElement = element;
					
					scope.isSearchModalExpanded = false;
					scope.partialsLoaderService = PartialsLoaderService
					
					scope.initPlusMinusHandler = function(){
						attachPlusMinusClickHandler();
					}
					
					//shows the search modal
					 scope.showSearchModal = function(typeId,callback,uuid,event){
						 if(scope.isSearchModalExpanded){
							 scope.isSearchModalExpanded = false;
						 }else {
							   scope.isSearchModalExpanded = true;
                               scope.getSavedSearchPerProcess(typeId,callback,uuid);
						 }
                       jQuery(event.target).closest(".plm-container").find('.plm-search').slideToggle("fast");
                       
               }
               //performs process saved search
               scope.performProcessSearch = function(pKey,uuid,index,event){
                       element.find(".existing-saved-search-plm").unbind("click").bind("click",function(){
                       var processKey = pKey;
                       var index = jQuery(this).attr("index");
                       
                       var existingContainer = element.find("#existing-saved-search-details-container-plm-"+uuid);
                       
                       var searchQuery ={};
                       searchQuery["pageSize"]=PROCESS_CB_CONSTANTS.PLM_DEFAULT_PAGESIZE;
                       searchQuery["pageNumber"]=PROCESS_CB_CONSTANTS.PLM_DEFAULT_PAGENUMBER;
                       searchQuery["businessConsoleRequest"]=true;
                       searchQuery["processKey"] = processKey;
                       
                       existingContainer.find(".plm-search-criteria-"+uuid).children().each(function(){
                               var searchName = jQuery(this).find(".criteria-combo-box").val();
                               var searchValue = "";
                               jQuery(this).find(".criteriaValue").each(function(e){
                                       if(jQuery(this).css("display") == "block"){
                                               searchValue = jQuery(this).children().first().val();
                                       }
                               });
                               
                               
                               if(searchName=="lastUpdatedDate" && searchValue!="0"){
                                       scope.getDateRange(searchValue,searchQuery,1,"","lastUpdatedDate");
                               }
                               else if(searchName=="startDate" && searchValue!="0"){
                                       scope.getDateRange(searchValue,searchQuery,2, "","startDate");
                               }else{
                                       searchQuery[searchName] = searchValue;  
                               }
                       });
                       
                       element.find(".plm-search-criteria-"+uuid).closest(".plm-search").slideToggle("fast");
                       element.find(".search-text-plm-"+uuid).val(PlaceholderConstants.CUSTOM_SEARCH_PLACEHOLDER);
                       if(index && scope.selectedPLMBadges){
                    	   scope.selectedPLMBadges[index] ="";
                       }
                       scope.pageNumPLM = searchQuery["pageNumber"];
					   scope.pageSizePLM = searchQuery["pageSize"];
                  
                            var searchQueryJson = JSON.stringify(searchQuery);
                            scope.processService.updatePLMSearchQuery(uuid, searchQueryJson);
                            
                            scope.restClient.invoke(REST_URLS.PROCESS_TASK_INSTANCE_SEARCH_POST, function(responseText,status, headers, config,$scope) {
                                    
                            var processInstances = responseText.processBadges.instances;
                            scope.totalProcessInstancesCount = responseText.processInstanceCount.instancesCount;
                            var detailsPortletAlias = "wmp" + responseText.detailsPortletAlias;
                                            for(var i=0;i<processInstances.length;i++){
                                    var processInstance = processInstances[i];
                                    var lastDate = new Date(processInstance.lastTime);
                                    processInstance.lastTime = jQuery.format.date(lastDate, "dd MMM yyyy H:mm:ss");
                                    processInstance.processdetail = "/webm.apps.mon.biz.process.instance.detail?" + detailsPortletAlias + ".modelId=" + scope.selectedProcessKey
                                        + '&' + detailsPortletAlias + ".instanceId=" + processInstance.instanceId;
                                }
                                                if(typeof scope.tlmService!="undefined"){
                                                                scope.tlmService.addCachedGridRows(PLMSourceConstants.PLM_PROCESSTYPE,processInstances, scope.selectedPLMCB);
                                                }
                                scope.plmGridRows = JSON.stringify(processInstances);
                                var payload = {"pageNumPLM": scope.pageNumPLM, "pageSizePLM": scope.pageSizePLM, "totalProcessInstancesCount": scope.totalProcessInstancesCount};
                                scope.eventBus.fireEvent(EventConstants.PLM_LOADED+"_"+uuid, scope.plmGridRows,payload);
                                var badgePayload = {
            							"type":LIST_MANAGEMENT_CONSTANT.PLM_TABLE,
            							"uuid":uuid,	//uuid is inherited from workstream (if used under workstream)
            							"badgeType":""
            					};
                                scope.eventBus.fireEvent(EventConstants.LM_CUSTOM_SEARCH, badgePayload);
                                        
                                }, function(response,status, headers, config,scope) {
                                        scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.PROCESS_TASK_INSTANCE_SEARCH_POST.url,"source":scope.instance});
                                },"",searchQueryJson,scope);
                         });
					 }
					scope.initTabEvent = function(){
						element.find(".saved-search-dropdown-plm").unbind("change").change(function(){
			        		var selectedUUID = jQuery(this).attr("uuid");
			        		var pKey = jQuery(this).attr("pKey");
			        		var container=element.find(".plm-search");
							var deleteBtn=container.find(".delete-btn-saved-search-plm");
			        		var goBtn = container.find("#execute-saved-search-plm-"+selectedUUID);
			        		var showDetail = container.find("#show-detail-plm-" + selectedUUID);
			        		var existingSearchTermContainer = element.find("#existing-saved-search-details-container-plm-" + selectedUUID);
			        		var updateBtn = element.find("#save-existing-saved-search-plm-"+selectedUUID);
			        		var selectedVal = jQuery(this).val();
			        		if(selectedVal == "select"){
			        			if(!deleteBtn.hasClass("disable-content")){
			        				deleteBtn.addClass("disable-content");
			        			}
			        			if(!goBtn.hasClass("bc-button-disabled")){
			        				goBtn.addClass("bc-button-disabled");
			        			}
			        			if(!showDetail.hasClass("disable-content")){
			        				showDetail.addClass("disable-content");
			        			}
			        			showDetail.text(MessageConstants.SHOW_DETAILS);
			        			if(!existingSearchTermContainer.hasClass("hidden")){
			        				existingSearchTermContainer.addClass("hidden");
			        			}
			        			if(!updateBtn.hasClass("disable-content")){
			        				updateBtn.addClass("disable-content")
			        			}
			        			
			        		}else{
			        			deleteBtn.removeClass("disable-content");
			        			goBtn.removeClass("bc-button-disabled");
			        			showDetail.removeClass("disable-content");
			        			if(showDetail.text() != MessageConstants.SHOW_DETAILS){
			        				updateBtn.removeClass("disable-content");
			        			}else{
			        				updateBtn.addClass("disable-content");
			        			}
			        			
			        			// Generate List of saved search
			        			
			        			var existingSavedSearchContainer = element.closest(".plm-container").find("#existing-saved-search-details-container-plm-" +selectedUUID);

			        			//clear all existings
			        			var allCriteriaFields = existingSavedSearchContainer.find(".criteria");
			        			allCriteriaFields.each(function(e){
			        				jQuery(this).find(".bc-saved-search-minus-icon").trigger("click");
			        			});
			        			
			        			//add new Fields
			        			for(var i=0 ; i<scope.processSavedSearch.length;i++){
			        				if(scope.processSavedSearch[i].ID == selectedVal){
			        					var terms = scope.processSavedSearch[i].searchTerms
			        					var searchTerms = [];
			        					if(terms.constructor == Object){
			        						searchTerms.push(terms);
			        					}else{
			        						searchTerms = terms;
			        					}
			        					
			        					for(var j=0;j<searchTerms.length;j++){
			        						var lastElement = existingSavedSearchContainer.find(".criteria").last();
					        				var criteria=lastElement.find(".criteria-combo-box");
					        				if(criteria.val() != searchTerms[j].termName){
					        					criteria.val(searchTerms[j].termName).trigger("change");
					        				}
					        				var criteriaValueElements=lastElement.find(".criteriaValue");
					        				criteriaValueElements.each(function(e){
					        					if(jQuery(this).css("display") == 'block'){
					        						criteriaValue = jQuery(this).children().first();
					        						if(criteriaValue.val() != searchTerms[j].termValue){
														criteriaValue.val(searchTerms[j].termValue).trigger("change");
													}
					        					}
					        				});
											
					        				if(j+1<searchTerms.length){
					        					lastElement.find(".bc-saved-search-plus-icon").trigger("click");
					        				}
			        					}
			        					
			        				}
			        				
			        			}
			        		}
			        		
			        	});
						
						
						element.find(".update-saved-search-plm").unbind("click").bind("click",function(){
							var dialogMessage = MessageConstants.SAVED_SEARCH_UPDATE_CONFIRMATION;
							
							var uuid = element.attr("uuid");
							var pKey = element.attr("pKey");
							
							scope.partialsLoaderService.launchConfirmDialog(dialogMessage,function(){
									
									var savedSearchSelectionBox=element.find("#savedSearch-selection-plm-"+uuid);
									var savedSearchName =savedSearchSelectionBox.val();
									var isGlobal = savedSearchSelectionBox.find(":selected").closest("optgroup").attr("id") ==="privateSavedSearchPlm" ? "false":"true";
									var requestFrom = pKey;
									
									var savedSearchInput = {
											"ID":savedSearchName,
											"searchTerms": scope.getSearchTerms(uuid,true,scope.config.params.type,savedSearchSelectionBox),
											"requestFrom":requestFrom,
											"global":isGlobal,
									};
									
									scope.restClient.invoke(REST_URLS.UPDATE_SAVED_SEARCH,function(response,status,headers,config,$scope){
										scope.eventBus.fireEvent(NotificationConstants.SUCCESS,MessageConstants.GENERIC_UPDATED_SUCCESS_NOTIFICATION.replace("{0}",savedSearchName));
									},function(response,status,headers,config,$scope){
										scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR +REST_URLS.UPDATE_SAVED_SEARCH.url,"source":scope.instance});
									},"",savedSearchInput,scope);
							});
						});
						
						element.find(".showHideBtn").unbind("click").bind("click",function(){
							var container=element.find(".plm-search");
							var selectedUUID = element.closest(".plm-container").attr("uuid");
							var showHideBtn = jQuery(this);
							if(scope.config)
								var existingSearchTermContainer = element.closest(".lm-container").find("#existing-saved-search-details-container-plm-" + selectedUUID);
							else
								var existingSearchTermContainer = element.closest(".plm-container").find("#existing-saved-search-details-container-plm-" + selectedUUID);
																			
							if(container.find(".saved-search-dropdown-plm").val() == "select"){
								showHideBtn.text(MessageConstants.SHOW_DETAILS);
								if(!existingSearchTermContainer.hasClass("hidden")){
									existingSearchTermContainer.addClass("hidden");
								}
							}else{
								if(showHideBtn.text() == MessageConstants.SHOW_DETAILS){
									showHideBtn.text(MessageConstants.HIDE_DETAILS);
									jQuery(this).closest(".existing-saved-search-container").find(".update-saved-search-plm").removeClass("disable-content");
									existingSearchTermContainer.removeClass("hidden");
								}else{
									showHideBtn.text(MessageConstants.SHOW_DETAILS);
									jQuery(this).closest(".existing-saved-search-container").find(".update-saved-search-plm").addClass("disable-content");
									if(!existingSearchTermContainer.hasClass("hidden")){
										existingSearchTermContainer.addClass("hidden");
									}
								}
							}
		        		});
						
						attachPlusMinusClickHandler();
					}
					
					/*jQuery(".search-icon-plm-custom").unbind("click").on("click",function(){
		        		var container = jQuery(this).closest(".plm-container");
		    			container.find(".search-clear-icon-whn-basic").hide();
		    			
		        		var searchBoxElement = jQuery(this).closest(".plm-container").find(".search-text-plm");
		    			searchBoxElement.attr("disabled","disabled");
		    			searchBoxElement.val("");
		    			searchBoxElement.attr("placeholder","Custom search applied");
		    			jQuery(this).closest(".plm-search").slideToggle("fast");
		    			
		    			var clearElement = container.find(".plm-close");
		    			
		    			clearElement.addClass("plm-clear-custom");
		    			
		    			container.find(".search-icon-basic-plm").addClass("disable-events");
		    			scope.executePLMSearch(scope.pKey,true);
		        	});*/
					
					jQuery(document).mouseup(function (e){
						var container = localElement.find(".plm-search:visible");
						var uuid = jQuery(e.target).closest('[data-uuid]').attr('data-uuid');
						var createSavedSearchDialogContainer = jQuery("#createSaveSearchModalPlm-"+uuid);
	    			    if (!container.is(e.target) // if the target of the click isn't the container...
	    			        && container.has(e.target).length === 0 && e.target.id!="plm-search"  // ... nor a descendant of the container 
	    			        &&	createSavedSearchDialogContainer.has(e.target).length==0){ // nor the Process Saved search Modal dialog
	    			    	
	    			    	if(container.is(":visible")){
	    			    		container.slideUp("fast");
	    			    	}
	    			    }
	    			    
					});
					
					element.find(".plm-search-clear").unbind("click").on("click",function(){
		        		var tlmContainer=jQuery(this).closest(".plm-container");
		        		
						var searchBoxElement = tlmContainer.find(".search-text-plm");
		    			searchBoxElement.removeAttr("disabled");
		    			searchBoxElement.attr("placeholder",localScope.config.geti18n().SBPCORI0839);
		        	
		        	});
					
					element.find(".plm-close").unbind("click").on("click",function(){
		        		var tlmContainer=jQuery(this).closest(".plm-container");
		        		
						var searchBoxElement = tlmContainer.find(".search-text-plm");
		    			searchBoxElement.removeAttr("disabled");
		    			searchBoxElement.attr("placeholder",localScope.config.geti18n().SBPCORI0839);
		        	
		        	});
					
					attachPlusMinusClickHandler();
					
					function detachPlusMinusClickHandler(){
		        		element.closest(".plm-container").find(".bc-saved-search-plus-icon").unbind( "click" );
		        	}
					
					function attachPlusMinusClickHandler(){
		        		element.closest(".plm-container").find(".bc-saved-search-plus-icon").click(function(){    		
		            		//Cloning the first element appending to the html
		        			
		        			var selectedElement = jQuery(this);
		        			var container = selectedElement.closest(".saved-search-container");
		        			
		        			var allElements= container.find(".criteria");
		        			var lastElement = container.find(".criteria").last();
		        			
		        			if(lastElement.find(".criteria-combo-box option:enabled").length >1){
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

		        			
		        				
		        				if(lastElement.find(".criteria-combo-box option:enabled").length <=1){
		        					container.find(".criteria .bc-saved-search-plus-icon").css("visibility","hidden");
		        				}else{
		        					container.find(".criteria .bc-saved-search-plus-icon").css("visibility","visible");
		        				}

		        			}
		        			
		            		detachPlusMinusClickHandler();
		            		attachPlusMinusClickHandler();
		            	});
					
						element.closest(".plm-container").find(".bc-saved-search-minus-icon").unbind("click").click(function(){ 
							var selectedElement = jQuery(this);
		        			var container = selectedElement.closest(".saved-search-container");
		        			
		        			if(container.children().length>1){
		        				
		        				var criteria = selectedElement.closest(".criteria");
		        				var deleteOptionVal = criteria.find(".criteria-combo-box :selected").val();
		        				
		        				criteria.remove();
		        				
		        				var allElements= container.find(".criteria");
		        				allElements.find(".criteria-combo-box option[value='" +deleteOptionVal + "']").removeAttr("disabled").attr("enabled","enabled");
		        					
		        				
		        				if(container.find(".criteria").last().find(".criteria-combo-box option").length >=2){
		        					container.find(".criteria .bc-saved-search-plus-icon").css("visibility","visible");
		            			}
		        			}
		            	});
						attachSearchTypeEvents();
						
					} // plusminus click handler
					
				 	function attachSearchTypeEvents(){
				 		localElement.find(".criteria-combo-box").unbind("change").change(function(){
		        			
		        			var selectedElement = jQuery(this);
		        			var container = selectedElement.closest(".saved-search-container");

		        			var oldValue = jQuery(this).find("option[selected='selected']").val();
		        			var newValue = jQuery(this).val();
		        			
		        			
		        			var allElements= container.find(".criteria");
		    				allElements.find(".criteria-combo-box option[value='" +oldValue + "']").removeAttr("disabled").attr("enabled","enabled");
		    				allElements.find(".criteria-combo-box option[value='" +newValue + "']").removeAttr("enabled").attr("disabled","disabled");
		    				
		    				
		    				
		    				selectedElement.find("[selected=selected]").removeAttr("selected");
		    				selectedElement.find(":selected").attr("selected","selected");
		    				selectedElement.find("option[value='" + newValue + "']").removeAttr("disabled").attr("enabled","enabled");
		        			
		    				selectedElement.closest(".criteria").find(".criteriaValue").hide();
		        			var findClass = "."+newValue;
		        			selectedElement.closest(".criteria").find(findClass).show();
		        			
		        		});
		        	}
				}
			};
		} ]);
