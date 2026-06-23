// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var getLMColumns = function (permission,selectedColumns,businessDataColumns,source,showActions, scope){
	
	//var columnList = new Array();
	var columns = new Array();
	var sortedColumns = selectedColumns;
	var hasSortedColumnsConfigured = scope.config.params && scope.config.params.sortedColumns && scope.config.params.sortedColumns.trim
		? scope.config.params.sortedColumns.trim() : false;
	if (hasSortedColumnsConfigured) {
		var actualSortedString = scope.config.params.sortedColumns && scope.config.params.sortedColumns.trim
			? scope.config.params.sortedColumns.trim() : scope.config.params.sortedColumns;
		if (actualSortedString) {
			var sortedCol = [];
			var fields = actualSortedString.split('#');
			var fieldObjs = [];
			for (var i = 0; i < fields.length; i++) {
				var field = fields[i];
				var fieldDetails = field.split('&&');
				if (fieldDetails.length > 1) {
					var fieldObj = {};
					for (var j = 0; j < fieldDetails.length; j++) {
						var f = fieldDetails[j];
						var fName = f.split('_@_');
						if (fName.length > 1 && fName[0] === 'displayFieldName') {
							sortedCol.push(fName[1]);
						}
						fieldObj[fName[0]] = fName[1];
					}
					fieldObjs.push(fieldObj);
				} else {
					var fName = fieldDetails[0].split('_@_');
					sortedCol.push(fName[1]);
					var fieldObj = {};
					fieldObj[fName[0]] = fName[1];
					fieldObjs.push(fieldObj);
				}
			}
			if (sortedCol.length > 0) {
				sortedColumns = sortedCol;
			}
			var isBDField = function(allFields, field) {
				var isBusinessDataField = false;
				for(var i = 0; i < allFields.length; i++) {
					var f = allFields[i];
					if (f.displayFieldName && f.displayFieldName === field) {
						// is bd field
						isBusinessDataField = true;
						break;
					}
				}
				return isBusinessDataField;
			}
			for(var key in sortedColumns){
				if(sortedColumns.hasOwnProperty(key)){
					var isBusinessDataField = isBDField(fieldObjs, sortedColumns[key]);
					if (isBusinessDataField) {
						columns=getLMOrderedBusinessDataColumn(columns,sortedColumns[key],source);
					} else {
						columns=getLMOrderedColumn(columns,sortedColumns[key],source, scope);
					}
				}
			}
		}
	} else {
		for(var key in selectedColumns){
			if(sortedColumns.hasOwnProperty(key)){
				columns=getLMOrderedColumn(columns,sortedColumns[key],source, scope);
			}
		}
		if(businessDataColumns){
			for(var key in businessDataColumns){
				if(businessDataColumns.hasOwnProperty(key)){
					columns=getLMOrderedBusinessDataColumn(columns,businessDataColumns[key],source);
				}
			}
		}
	}
		//Add the 1st Column as the default value based on the taskTypeDefaultId user preference
		if(source != PLMSourceConstants.PLM_PROCESSTYPE && source != CLMSourceConstants.CLM_CASETYPE && source != CLMSourceConstants.KL_CASETYPE 
				&& source != CLMSourceConstants.CLM_CUSTOM_SEARCH){
			columns.splice(0,1); // remove the first column to add preferences column
			var maxWidth = 140;
			var minWidth = 120;
			if (scope.tlmDefaultColumnValue=="customId" && scope.config.params.customID_columnWidth) {
				minWidth = parseInt(scope.config.params.customID_columnWidth);
				maxWidth = minWidth + 20;
			}
			columns.unshift({
				field:'taskTypeDefaultValue',id: "taskTypeDefaultValue",
				name: (scope.tlmDefaultColumnValue=="taskId"?"Task ID" : (scope.tlmDefaultColumnValue=="customId"?"Custom ID" :
					(scope.utilService.isEmpty(scope.config.params.customTaskName) ? "Task Name" : scope.config.params.customTaskName) )) ,
				//name:"Task ID",
				minWidth:minWidth,
				maxWidth:maxWidth,
				headerCssClass:'pull-left-10',
				sortable: true,
				formatter: function (row, cell, value, columnDef, dataContext) {
		    		  var col="";	
		    		  		if(scope.config.params.type == "inbox")
		    		  			col=getInboxLMColumnFormatter(col,row, cell, value, columnDef, dataContext,source);
		    		  		else
		    		  			col=getLMColumnFormatter(col,row, cell, value, columnDef, dataContext,source);
		    		  return col;
		    	  }
			});
		}
		var actionsEnabled = false;

		if(source==TLMSourceConstants.TLM_TASKTYPE || source==TLMSourceConstants.TLM_INBOX){
			actionsEnabled = scope.permissionService.getGlobalPermissions().canViewTaskListActions;
			var maxColumns = scope.sharedService.getListManagementMaxColumns(PREFERENCE_CONSTANTS.TASK_LIST_MANAGEMENT_MAX_COLUMNS);//includes taskId and status and actions
			for(var i = 0; i < columns.length; i++){
				if(columns[i].name == "Accept"){
					maxColumns = parseInt(maxColumns) + 1;
					break;
				}
					
			}
			if(columns.length>maxColumns){
				var elementsToRemove = columns.length-maxColumns;
				columns = columns.splice(0,maxColumns);
			}
		} else if(source==TLMSourceConstants.TLM_PROCESSTYPE || source == PLMSourceConstants.PLM_PROCESSTYPE){
			actionsEnabled = scope.permissionService.getGlobalPermissions().canViewProcessListActions;
			var maxColumns = scope.sharedService.getListManagementMaxColumns(PREFERENCE_CONSTANTS.PROCESS_LIST_MANAGEMENT_MAX_COLUMNS);//includes taskId and status and actions
			if(columns.length>maxColumns){
				var elementsToRemove = columns.length-maxColumns;
				columns = columns.splice(0,maxColumns);
			}
		} else if( source == CLMSourceConstants.CLM_CASETYPE || source == CLMSourceConstants.KL_CASETYPE || source==CLMSourceConstants.CLM_INBOX || source==CLMSourceConstants.CLM_CUSTOM_SEARCH){
			actionsEnabled = scope.permissionService.getGlobalPermissions().canViewCaseListActions;
				var maxColumns = scope.sharedService.getListManagementMaxColumns(PREFERENCE_CONSTANTS.CASE_LIST_MANAGEMENT_MAX_COLUMNS);//includes taskId and status and actions
				if(columns.length>maxColumns){
					var elementsToRemove = columns.length-maxColumns;
					columns = columns.splice(0,maxColumns);
				}
		}
		
		
		//Add the 1st Column as the default value based on the taskTypeDefaultId user preference
		
		if(showActions != false && actionsEnabled){
		
		//ACTIONS
			columns.push({
				field:'actions',id: "actions",name:'Actions',maxWidth:70,align:'middle', cssClass: "tac",
				formatter: function (row, cell, value, columnDef, dataContext) {
					var col="";
					if (dataContext.id!= null) {
						col += '<img class="caret-lg bc-img-drawer-actions-arrowhead-12x12"  src="" alt=""  taskId=\"'+
						dataContext.id+'\" status=\"'+dataContext.status+'\" celltype="actionCell" source=\"'+dataContext.source+'\" tasktypeid=\"'+dataContext.taskTypeId+'\" id="dropdownMenu_actions" style="display:none"></img>';
					}
					return col;
				},
				asyncPostRender: function(cellNode, row, dataContext, colDef) {
				 }
			});
		}
		
		return columns;
};

function getLMOrderedColumn(columns, selectedColumn, source, scope) {

	if (selectedColumn == "CASE ID"	|| selectedColumn == "ID") {
		var headerCssClassTaskId;
		if (selectedColumn == "TASK ID") {
			var colName = "Task ID";
			headerCssClassTaskId = 'pull-left-10';
		} else {
			var colName = "ID";
			headerCssClassTaskId = '';
		}
		if (scope.config.params.type != "inbox"
				&& source != CLMSourceConstants.CLM_INBOX) {
			columns.push({
				field : 'id',
				id : "id",
				name : colName,
				minWidth : 120,
				maxWidth : 140,
				sortable: true,
				headerCssClass : headerCssClassTaskId,
				formatter : function(row, cell, value, columnDef, dataContext) {
					var col = "";
					if (source == CLMSourceConstants.CLM_CASETYPE || 
							source == CLMSourceConstants.KL_CASETYPE || 
							source == CLMSourceConstants.CLM_CUSTOM_SEARCH)
						col = getCLMTypeColumnFormatter(col, row, cell, value,
								columnDef, dataContext, source);
					else
						col = getLMColumnFormatter(col, row, cell, value,
								columnDef, dataContext, source);
					return col;
				}
			});
		} else {
			columns.push({
				field : 'id',
				id : "id",
				name : colName,
				minWidth : 120,
				maxWidth : 140,
				sortable: true,
				formatter : function(row, cell, value, columnDef, dataContext) {
					var col = "";
					if (source == CLMSourceConstants.CLM_INBOX) {
						col = getInboxCLMColumnFormatter(col, row, cell, value,
								columnDef, dataContext);
					} else {
						col = getInboxLMColumnFormatter(col, row, cell, value,
								columnDef, dataContext);
					}
					return col;
				},
			});
		}
		return columns;
	}

	else if (selectedColumn == "CUSTOM ID PROCESS") {
		columns.push({
			field : 'id',
			id : "id",
			name : 'Custom ID',
			minWidth : 150,
			sortable: true,
			formatter : function(row, cell, value, columnDef, dataContext) {
				var col = "";
				col = getLMColumnFormatterForProcess(col, row, cell, value, columnDef,
						dataContext, source);
				return col;
			}
		});
		return columns;
	}
	
	else if((selectedColumn == "CASE_NUMBER" && (source == CLMSourceConstants.CLM_CASETYPE || source == CLMSourceConstants.KL_CASETYPE || source == CLMSourceConstants.CLM_CUSTOM_SEARCH)) || 
			(selectedColumn == "case_number" && source == CLMSourceConstants.CLM_CASETYPE)){
		 columns.push({
				field:selectedColumn.toLowerCase(),id: selectedColumn.toLowerCase(),name:"Case Number",sortable: true,
			    	  formatter: function (row, cell, value, columnDef, dataContext) {
			    		  var col="";
			    		  col=getCLMTypeColumnFormatter(col,row, cell, value, columnDef, dataContext,source);
			    		  return col;
			    	  }  
			});
		 console.info("TaskUtil:CORE\t"+"return "+columns);
		 return columns;
	}

	else if (selectedColumn == "STATUS") {
		switch(source){
		case CLMSourceConstants.CLM_CASETYPE:
		case CLMSourceConstants.CLM_CUSTOM_SEARCH:
		case CLMSourceConstants.KL_CASETYPE:
				columns.push({
					field:'status',
					id: "status",
					name:scope.rootService.headerConstants[4],
					maxWidth:90,align:'center',
					cssClass: "tac",
					headerCssClass: 'tac',
					formatter:function (row, cell, value, columnDef, dataContext){
						var col="";
			    		if (dataContext.id!= null&& typeof value !='undefined') {		            	            			 
			    			 if(value=='open' || value=='Open' ){
			    			   col += '<img class=\"bc-case-status-icon-open-28\"  src="" alt=""  title=\"'+initCap(value)+'\"/>';
			    			 }else if(value=='reopen' || value=='Reopen'){
			    			   col += '<img class=\"bc-case-status-icon-reopen-28\"  src="" alt=""  title=\"'+initCap(value)+'\"/>';
			    			 }else if(value=='pending' || value=='Pending'){
			    			   col += '<img class=\"bc-case-status-icon-pending-28\"  src="" alt=""  title=\"'+initCap(value)+'\"/>';
			    			 }else if(value=='new' || value=='New'){
				    			   col += '<img class=\"bc-case-status-icon-new-28\"  src="" alt=""  title=\"'+initCap(value)+'\"/>';
				    		 }else if(value=='closed' || value=='Closed'){
			      			   col += '<img class=\"bc-case-status-icon-closed-28\"  src="" alt=""  title=\"'+initCap(value)+'\"/>';
			      			 }else if(value=='resolved' || value=='Resolved'){
			        			   col += '<img class=\"bc-case-status-icon-resolved-28\"  src="" alt=""  title=\"'+initCap(value)+'\"/>';
			        		 }
			    			 else if(value=='completed' || value=='Completed'){
			        			   col += '<img class=\"bc-img-process-status-completed\"  src="" alt=""  title=\"'+initCap(value)+'\"/>';
			        			 }
			    			 else if(value=='error' || value=='Error'){
			        			   col += '<img class=\"bc-img-process-status-error\"  src="" alt=""  title=\"'+initCap(TooltipConstants.FAILED)+'\"/>';
			        			 }
			    			 else if(value=='expired' || value=='Expired'){
			        			   col += '<img class=\"bc-img-task-status-expired\"  src="" alt=""  title=\"'+initCap(value)+'\"/>';
			        			 }
			    			 else if(value=='scheduled' || value=='Scheduled'){
			        			   col += '<img class=\"bc-img-task-status-scheduled\"  src="" alt=""  title=\"'+initCap(value)+'\"/>';
			        			 }
			    			 else if(PROCESS_STATUS_RUNNING.indexOf(value) > -1){
			    				 col += '<img class=\"bc-img-task-status-active\"  src="" alt=""  title=\"'+PLM_INSTANCE_STATUS_CONSTATNTS.RUNNING+'\"/>';
			    			 }else if(PROCESS_STATUS_FAILED.indexOf(value) > -1){
			    				 col += '<img class=\"bc-img-process-status-error\"  src="" alt=""  title=\"'+PLM_INSTANCE_STATUS_CONSTATNTS.FAILED+'\"/>';
			    			 }else if(PROCESS_STATUS_OTHERS.indexOf(value) > -1){
			    				 col += '<img class=\"bc-img-process-status-others\"  src="" alt=""  title=\"'+PROCESS_STATUS_CONSTANTS_VALUE[dataContext.status]+'\"/>';
			    			 }else if(PROCESS_STATUS_COMPLETED.indexOf(value) > -1){
			    				   col += '<img class=\"bc-img-process-status-completed\"  src="" alt=""  title=\"'+PLM_INSTANCE_STATUS_CONSTATNTS.COMPLETED+'\"/>';
			    			 }else{
			    				 col += '<img class=\"bc-img-process-status-others\" src="" alt="" title=\"'+initCap(value)+'\" />';
			    			 }
			    		}
			    		return col;  
					}
				});
			break;
		default:
			columns.push({
				field : 'status',
				id : "status",
				name : 'Status',
				maxWidth : 90,
				align : 'center',
				cssClass : "tac",
				headerCssClass : 'tac',
				formatter : function(row, cell, value, columnDef,dataContext) {
					var col = "";
					if (dataContext.id != null
							&& typeof value != 'undefined') {
						if (value == 'active' || value == 'resubmitted') {
							col += '<img class=\"bc-img-task-status-active\" alt="" src=\"\" title=\"'
									+ initCap(value) + '\"/>';
						} else if (value == 'new') {
							col += '<img class=\"bc-img-task-status-new\" src="" alt=""   title=\"'
									+ initCap(value) + '\"/>';
						} else if (value == 'suspended') {
							col += '<img class=\"bc-img-task-status-suspended\" src="" alt=""   title=\"'
									+ initCap(value) + '\"/>';
						} 
						else if (value == 'scheduled') {
							col += '<img class=\"bc-img-task-status-scheduled\"  src="" alt=""  title=\"'
									+ initCap(value) + '\"/>';
						}else if (value == 'cancelled') {
							col += '<img class=\"bc-img-task-status-cancelled\"  src="" alt=""  title=\"'
									+ initCap(value) + '\"/>';
						} else if (value == 'completed') {
							col += '<img class=\"bc-img-task-status-completed\"  src="" alt=""  title=\"'
									+ initCap(value) + '\"/>';
						} else if (value == 'error') {
							col += '<img class=\"bc-img-task-status-error\"  src="" alt=""  title=\"'
									+ initCap(TooltipConstants.FAILED)
									+ '\"/>';
						} else if (value == 'expired') {
							col += '<img class=\"bc-img-task-status-expired\"  src="" alt=""  title=\"'
									+ initCap(value) + '\"/>';
						} else if (PROCESS_STATUS_RUNNING.indexOf(value) > -1) {
							col += '<img class=\"bc-img-task-status-active\"  src="" alt=""  title=\"'
									+ PLM_INSTANCE_STATUS_CONSTATNTS.RUNNING
									+ '\"/>';
						} else if (PROCESS_STATUS_FAILED.indexOf(value) > -1) {
							col += '<img class=\"bc-img-task-status-error\"  src="" alt=""  title=\"'
									+ PLM_INSTANCE_STATUS_CONSTATNTS.FAILED
									+ '\"/>';
						} else if (PROCESS_STATUS_OTHERS.indexOf(value) > -1) {
							col += '<img class=\"bc-img-task-status-others\"  src="" alt=""  title=\"'
									+ PLM_INSTANCE_STATUS_CONSTATNTS.OTHERS
									+ '\"/>';
						} else if (PROCESS_STATUS_COMPLETED.indexOf(value) > -1) {
							col += '<img class=\"bc-img-task-status-completed\"  src="" alt=""  title=\"'
									+ PLM_INSTANCE_STATUS_CONSTATNTS.COMPLETED
									+ '\"/>';
						} else {
							col += '<img class=\"bc-img-task-status-others\"  src="" alt=""  />';
						}
					}
					return col;
				}
			});
			break;
		}
		if (scope.config.params.type == "inbox" && scope.utilService.isTrue(scope.config.params.showAccept)) {// need to add accept
														// button for inbox
			columns
					.push({
						field : 'accept',	
						id : "accept",
						name : 'Accept',
						align : 'middle',
						cssClass : "tac",
						headerCssClass : 'tac',
						formatter : function(row, cell, value, columnDef,
								dataContext) {
							var col = "";

							var showAcceptButton = true;
							if (typeof dataContext.currentUser != "undefined") {
								if (typeof dataContext.acceptedByList != "undefined") {
									if(dataContext.showAcceptMultipleTimes === true || dataContext.showAcceptMultipleTimes === "true") {
									if (Object.prototype.toString
											.call(dataContext.acceptedByList) === '[object Array]') {
										if (dataContext.acceptedByList.toString().toLowerCase()
												.indexOf(dataContext.currentUser.toLowerCase()) >= 0) {
											showAcceptButton = false;
										}
									} else {
										if (dataContext.acceptedByList.toString().toLowerCase() == dataContext.currentUser.toLowerCase()) {
											showAcceptButton = false;
										}
									}
									} else {
										showAcceptButton = false;
									}
								}
								if (dataContext.status != "active") {
									showAcceptButton = false;
								}
							}
							if (showAcceptButton) {
								col += "<button type=\"button\" class=\"btn btn-primary bc-btn-primary accept-button-inbox\"  taskid=\""
										+ dataContext.id
										+ "\" id=\"acceptTaskForInbox\">"+LabelConstants.ACCEPT+"</button>";
							}

							return col;
						}
					});
		}
		return columns;
	} else if (selectedColumn == "PROCESS DETAIL") {
		var lmService = new ListManagementService();
		columns
				.push({
					field : 'id',
					id : "id",
					name : lmService.tlmColumnListMap[selectedColumn].columnName,

					formatter : function(row, cell, value, columnDef,
							dataContext) {
						var col = "";
						col += '<a href="'
								+ dataContext.processdetail
								+ '" target="_blank" class="fa fa-pencil-square-o fa-2x"></a>';
						return col;
					}
				});
		return columns;
	} else if (selectedColumn == "Process TLM") {
		var lmService = new ListManagementService();
		columns.push({
			// Fix for SBP-755 (Issue-5)
			field : lmService.tlmColumnListMap[selectedColumn].fieldName,
			id : lmService.tlmColumnListMap[selectedColumn].fieldName,
			name : lmService.tlmColumnListMap[selectedColumn].columnName,

			formatter : function(row, cell, value, columnDef, dataContext) {
				var col = "";
				col += '<span class=\"toggle expand plmIconExpanded\" instId="'
						+ dataContext.instanceId + '"/>';
				return col;
			}
		});
		return columns;
	} else if (selectedColumn == "COLLABORATION TASK") {
		var lmService = new ListManagementService();
		columns
				.push({
					field : fieldName,
					name : lmService.tlmColumnListMap[selectedColumn].columnName,

					formatter : function(row, cell, value, columnDef,
							dataContext) {
						var col = "";
						if (dataContext.hasCollaborationTask) {
							col += '<span><img class=\"bc-img-icon-collaboration\"  src="" alt=""  /></span>';
						} else {
							col += '<span/>';
						}
						return col;
					}
				});
		return columns;
	} else if (selectedColumn === 'CUSTOM ID') {
		var lmService = new ListManagementService();
		if (typeof lmService.tlmColumnListMap[selectedColumn] != "undefined") {
			var fieldName = lmService.tlmColumnListMap[selectedColumn].fieldName;
			var title = lmService.tlmColumnListMap[selectedColumn].columnName;
			var customID_columnWidth = scope.config.params.customID_columnWidth;
			columns.push({
				field : fieldName,
				id : fieldName,
				name : title,
				sortable: true,
				minWidth: !isNaN(customID_columnWidth) ? parseInt(customID_columnWidth): undefined,
				resizable: false
			});
		}
		return columns;
	} else if (source == PLMSourceConstants.PLM_PROCESSTYPE) {
		var lmService = new ListManagementService();
		if (typeof lmService.plmColumnListMap[selectedColumn] != "undefined") {
			var fieldName = lmService.plmColumnListMap[selectedColumn].fieldName;
			var title = lmService.plmColumnListMap[selectedColumn].columnName;
			// var columnWidth =
			// lmService.tlmColumnListMap[selectedColumn].width;

			columns.push({
				field : fieldName,
				id : fieldName,
				name : title,
			});
			return columns;
		}
	} else {
		var lmService = new ListManagementService();
		if (typeof lmService.tlmColumnListMap[selectedColumn] != "undefined") {
			var fieldName = lmService.tlmColumnListMap[selectedColumn].fieldName;
			var title = lmService.tlmColumnListMap[selectedColumn].columnName;
			// var columnWidth =
			// lmService.tlmColumnListMap[selectedColumn].width;

			if(source === "CLM_CASETYPE"){				
				columns.push({
					field : fieldName,
					id : fieldName,
					name : title,
				});
			} else {
				columns.push({
					field : fieldName,
					id : fieldName,
					name : title,
					sortable: true,
				});
			}
			return columns;
		} else {
			columns.push({
				field : selectedColumn.toLowerCase(),
				id : selectedColumn.toLowerCase(),
				name : selectedColumn,
				cssClass : "clm-column-no-click",
			});
			return columns;
		}
	}

	return columns;

}

function getLMOrderedBusinessDataColumn(columns, selectedColumn,source){
	
	var fieldName = selectedColumn;
	var title = selectedColumn;
	var columnWidth = 100;
	
	columns.push({
		field:fieldName,id:fieldName,name:title,sortable: true,
	});
	return columns;
}

var dataGridView = new Array();

function attachHandlersToLM(grid, dataView,dataGrid,scope,permission,element,source,uuid, refreshGrid){
	 
	 dataGridView=dataGrid;
	 grid.onClick.subscribe(function(e,args){
		 
		 	var eventCell = grid.getCellFromEvent(e);
			var clickedCell = grid.getCellNode(eventCell.row, eventCell.cell);
			
			if(!dataView.getItemByIdx(eventCell.row)){ // sync the data if Modal throws an exception.
				dataView = grid.getData(); // grid always have the new data.
			}
			var taskData = dataView.getItemByIdx(eventCell.row);
			var selectedGridRowId = taskData.id;
			
			var taskTypeDefaultId = scope.tlmDefaultColumnValue;
			
			scope.defaultColumnValue = (taskTypeDefaultId ==  TASK_ID_DISPLAY_CONSTANT.TASK_NAME  && taskData.name && taskData.name.trim().length > 0) ?  taskData.name : 
				(taskTypeDefaultId == TASK_ID_DISPLAY_CONSTANT.CUSTOM_ID && taskData.customTaskID != undefined && taskData.customTaskID.trim().length > 0) ?
						taskData.customTaskID : taskData.id;
			
			if(typeof dataView.getItemByIdx(eventCell.row).delegatedFromList =="undefined" 
				&& typeof dataView.getItemByIdx(eventCell.row).delegatedToList =="undefined"){
				scope.removeDelegatePermission=false;
			}else if(scope.delegatePermission){
				scope.removeDelegatePermission=true;
			}
			
			if(typeof selectedGridRowId !="undefined" && selectedGridRowId != ""){ // update an activity stream's Task ID text box on selection
				scope.eventBus.fireEvent(EventConstants.LM_ROW_SELECTED, selectedGridRowId, scope);	//need to be removed later
				scope.eventBus.fireEvent(EventConstants.LM_ROW_SELECTED + "_" + uuid, selectedGridRowId, scope);
			}
			var selectedRows = grid.getSelectionModel().getSelectedRows();
			scope.selectedRows = selectedRows;
			
			
			
			 if (jQuery(e.target).hasClass("toggle") &&
                    jQuery(e.target).hasClass("expand") &&
                    !jQuery(e.target).hasClass("plmIconExpanded") &&
                    !jQuery(e.target).hasClass("plm-exp-collapse")
                    ) {//expand
		      var item = dataView.getItem(args.row);
		      if(item.childTaskCount <= 200){
		    	  scope.getTaskChildren(item.id,source);
			      e.stopImmediatePropagation();  
		      }else{
		    	  var rootService = new RootService();
		  		  var selTab = "tab=2";
		  		  /*if(rootService.userPreferences.selectedTDTab == TAB_CONSTANTS.TD_SUMMARY){
		  			  selTab = "tab=1";
		  		  }else if(rootService.userPreferences.selectedTDTab == TAB_CONSTANTS.TD_BUSINESS_DATA){
		  			  selTab = "tab=2";
		  		  }*/
		  		  var showChildTasks = false;
		  		  if(item.childTaskCount>0)
		  			  showChildTasks=true;
		  		  var url = "#/taskDetail/" + item.id + "/" + item.taskAppName + "/" + item.taskTypeName + "/?" + selTab + "&showChildTasks=" + showChildTasks;
		    	  $(window).location.href = url;
		      }
		    }//PROCESS EXPAND
			 else if(jQuery(e.target).hasClass("toggle") && jQuery(e.target).hasClass("expand") && jQuery(e.target).hasClass("plm-exp-collapse")){
                var item = dataView.getItem(args.row);
                scope.getProcessChildren(item.instanceId,source,uuid);
			 } //PROCESS COLLAPSE
			 else if(jQuery(e.target).hasClass("toggle") && jQuery(e.target).hasClass("collapse") && jQuery(e.target).hasClass("plm-exp-collapse")){
                var item = dataView.getItem(args.row);
                var dataObj = collapseLMProcessNodes(dataView.getItems(),item.id);
                dataView.beginUpdate();
                dataView.setItems(dataObj);
                dataView.endUpdate();
                dataView.refresh();
                grid.invalidate();
                grid.resizeCanvas();//SBP-600 (Issue 14)
                scope.lmService.addCachedGridRows(PLMSourceConstants.PLM_PROCESSTYPE, dataObj, uuid);
			 }
			 else if(jQuery(e.target).hasClass("toggle") && jQuery(e.target).hasClass("collapse") && !jQuery(e.target).hasClass("plmIconExpanded")&& !jQuery(e.target).hasClass("plm-exp-collapse")){//collapse
		    	var item = dataView.getItem(args.row);
		    	var dataObj = collspaseNodes(dataView.getItems(),item.id);
		    	dataView.beginUpdate();
		    	dataView.setItems(dataObj);
		    	dataView.endUpdate();
		    	dataView.refresh();
		    	grid.invalidate();
		    	grid.resizeCanvas();//SBP-600 (Issue 14)
		    	
		    	scope.taskGridRows = JSON.stringify(dataObj);
				scope.plmTreeGridRows = scope.taskGridRows;
				scope.originalGridRows=dataObj;
				scope.lmService.addCachedGridRows(source,dataObj, scope.config.params.typeId);
		    	
		    }
			//handling actions menu
		    else if(typeof clickedCell.children[0] !="undefined"&&clickedCell.children[0].getAttribute("celltype")=="actionCell"){
		    	 var item = dataView.getItem(args.row);
		    	 if(item)
		    		 scope.lmService.childTaskCount = item.childTaskCount;
		    	if(typeof scope.inboxName!="undefined"&&scope.inboxName==="My Inbox" || scope.source === TLMSourceConstants.TLM_PROCESS_INSTANCES || scope.source === TLMSourceConstants.TLM_INBOX){ //For My Inbox, PLM TaskList Actions menu needs to be displayed after permission call ( Fix for SBP-782 Issue-1 )
		    		var taskTypeId = jQuery(clickedCell.children[0]).attr("tasktypeid");
		    		var myInboxPermissionLoadedCallback = function(eventType,payload,context){
		    			var scope = context;
		    			//alert("callback");
		    			var permission = payload[clickedCellCtx.taskTypeId];
		    			handleLMActionsMenuDisplay(clickedCellCtx.grid,clickedCellCtx.args,scope,clickedCellCtx.element,
		    					clickedCellCtx.eventCell,permission,clickedCellCtx.source,clickedCellCtx.clickedCell);
		    		}
		    		var clickedCellCtx ={};
		    		clickedCellCtx.grid=grid;
		    		clickedCellCtx.args=args;
		    		clickedCellCtx.element=element;
		    		clickedCellCtx.eventCell=eventCell;
		    		clickedCellCtx.permission=permission;
		    		clickedCellCtx.source=source;
		    		clickedCellCtx.clickedCell=clickedCell;
		    		clickedCellCtx.taskTypeId=taskTypeId;
		    		scope.clickedCellCtx=clickedCellCtx;
		    		scope.eventBus.clearEventListener(EventConstants.TASK_TYPE_PERMISSION_MYINBOX_LOADED + '_' + scope.uuid);
		    		scope.eventBus.addEventListener(EventConstants.TASK_TYPE_PERMISSION_MYINBOX_LOADED + '_' + scope.uuid, myInboxPermissionLoadedCallback);
		    		scope.eventBus.fireEvent(EventConstants.LOAD_TASK_TYPE_PERMISSION_MYINBOX + '_' + scope.uuid,taskTypeId,scope);
		    		
		    	}else{
		    		if(source == CLMSourceConstants.CLM_CASETYPE || source == CLMSourceConstants.KL_CASETYPE || source == CLMSourceConstants.CLM_CUSTOM_SEARCH){
		    			var taskTypeId = jQuery(clickedCell.children[0]).attr("tasktypeid");
		    			var caseActionsLoadedCallback = function(eventType,payload,context){
			    			var scope = context;
			    			//alert("callback");
			    			var permission = scope.caseService.casePermissions;
			    			handleLMActionsMenuDisplay(grid,args,scope,element,eventCell,permission,source,clickedCell);
			    		}
		    			scope.eventBus.clearEventListener(EventConstants.CASE_RECORD_ACTIONS_LOADED);
			    		scope.eventBus.addEventListener(EventConstants.CASE_RECORD_ACTIONS_LOADED, caseActionsLoadedCallback);
			    		var payload = {
			    				"caseInstanceId":item.id,
			    				"caseTypeId":scope.config.params.typeId
			    		};
			    		scope.eventBus.fireEvent(EventConstants.LOAD_CASE_RECORD_ACTIONS + "_" + scope.uuid,payload,scope);
		    		}
		    		else
		    			handleLMActionsMenuDisplay(grid,args,scope,element,eventCell,permission,source,clickedCell);
		    	}
		    }else if(typeof clickedCell.children[0] !="undefined"&&jQuery(clickedCell).find("[celltype=taskIdCell]").length>0){
		    	
		    	var noseYPos = e.clientY-103;
		    	jQuery(".modal-nose").animate({ 'top':noseYPos + 'px'},0, function(){
		            //end of animation.. if you want to add some code here
		        });
		    }else if(jQuery(e.target).hasClass("plmIconExpanded")){
		    	
		    		var selectedInstanceId= jQuery(e.target).attr('instId');		    		
		    		scope.getTaskInstancesForProcess(selectedInstanceId,1);
		    		
		    }else if(jQuery(clickedCell).find(".accept-button-inbox").length>0){
		    	if(scope.instance != "taskInbox_4C99F027_0098_1034_BE81_1_Controller") {		    		
		    		var btn = jQuery(clickedCell).find(".accept-button-inbox");
		    		var taskId = btn.attr("taskid");
		    		var dialogMessage = MessageConstants.ACCEPT_TASK_ACTION.replace("{0}", taskId);
		    		var params = scope.sharedService.getInboxSortingCache(scope.inboxId);
		    		scope.partialsLoaderService.launchConfirmDialog(dialogMessage,function(){
		    			scope.gadgetService.acceptTask(taskId, refreshGrid, params);
		    		});
		    	}
		    }else if(jQuery(clickedCell).find(".processInstanceId").length >0){
		    	var clickedElement = jQuery(clickedCell).find(".processInstanceId");
		    	scope.gadgetService.launchProcessDetailsModal(clickedElement.attr('instanceId'), scope.config.params.typeId, clickedElement.attr('modelType'),
		    			clickedElement.attr('deployVersion'),clickedElement.attr('status'));
		    }else if(jQuery(clickedCell).find(".taskInstanceId").length >0){
		    	if(!scope.config.params.showDetailsModal){
		    		var clickedElement = jQuery(clickedCell).find(".taskInstanceId");
		    		var payload = {};
		    		payload.instanceId = clickedElement.attr('taskInstanceId');
		    		payload.type = "tlm";
		    		payload.typeId = scope.config.params.typeId;
		    		scope.eventBus.fireEvent(EventConstants.TASK_DETAILS_DASHBOARD_LOADED,payload);
		    	}else{
		    		
		    		var clickedElement = jQuery(clickedCell).find(".taskInstanceId");
		    		var typeId = clickedElement.attr('taskTypeId');
		    		var taskInstanceId = clickedElement.attr('taskInstanceId');
		    		if(!typeId){
		    			typeId = scope.config.params.typeId;
		    		}
		    		scope.partialsLoaderService.closeTaskDetailsModal();

		    		/************************************CUSTOM CODE*************************************************************/

		    		// This will stop the Task Details modal opening
//		    		scope.restClient.invoke(REST_URLS.TASK_DETAILS, function(response) {    			
//		    			scope.gadgetService.launchTaskDetailsModal(taskInstanceId,typeId);
//		    		}, function(error){
//		    			scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":error,"source":scope.instance});
//		    		},null, null, null, taskInstanceId);

			    	// This will open the Student Record & return to the Business Console
		    		// Check link is clicked not just the cell - should be 1st check but kept inside custom code
		    		if(jQuery(e.target).hasClass("taskInstanceId cp")) {
		    			// Check task is available to accept
		    			// Get this from dataGridView, due to pagination bug dataView is aligned to 1st page rows only
		    			var newtaskData = dataGridView[taskInstanceId];
		    					    			
		    			if (newtaskData.taskstatus != "In Use" 
		    				|| newtaskData.acceptedByList == null
		    				|| newtaskData.acceptedByList.toUpperCase() === newtaskData.currentUser.toUpperCase()) {
					    	
		    				// Accept the task automatically
					    	scope.gadgetService.acceptTask(taskInstanceId, refreshGrid);
					    	
					    	// derive the URL
					    	var finUrl = location.href.substring(location.href.indexOf("/business.console"));
					    	var finishUrl = finUrl.replace(/\//g, "%2f").replace(/\./g, "%2E").replace(/\#/g, "%23").replace(/ /g, "%20");
					    	
					    	window.location.replace("/steps.pages.application.studentrecord.navigation?taskAction=ACCEPTED" +
		                        "&wmp_tc=steps.pages.application.studentrecord.navigation.studenttaskview&wmp_rt=render" +
		                        "&finishUrl=" + finishUrl +
		                        "&renderPortlet=true&taskID=" + taskInstanceId + "&wmpRecLock=steps.pages.application.studentrecord.navigation.recordlock" +
		                        "&wmpRecLock.Refresh=true&wmpRecLock.showUpdateButton=false&wmpRecLock.editMode=true&wmpRecLock.executeLock=true" +
		                        "&wmpRecLock.referenceIDType=STUDENT&wmpRecLock.referenceID=" + clickedCell.innerText + "&wmpEmpAct=steps.pages.application.studentrecord.navigation.employeeactivity" +
		                        "&wmpEmpAct.renderPortlet=false&wmpEmpAct.stud_ref_no=" + clickedCell.innerText + "&wmpSessNav=steps.pages.application.studentrecord.navigation.sessionnavigation" +
		                        "&wmpSessNav.stud_ref_no=" + clickedCell.innerText + "&wmpSessNav.bus_console=true" + "&wmpSessNav.resetEDM=true" +
		                        "&wmpPortletNav=PortletNavigation&wmpPortletNav.bus_console=true");		    		
					    		
		    			} else {
		    				scope.partialsLoaderService.launchAlertBox("Task currently in use by " + newtaskData.acceptedByList +
		    						". Click OK to continue");
		    			}
		    		}
			    	/************************************END CUSTOM CODE*************************************************************/

			    }
		    }else if(jQuery(clickedCell).find(".caseinstanceid").length >0){
		    	//for click on column "case number"
		    	if(scope.config.params.showDetailsModal){
                    var caseInstanceId = jQuery(clickedCell).find(".caseinstanceid").attr("caseInstanceId");
                    var caseTypeID = taskData && taskData.caseTypeID ? taskData.caseTypeID : scope.config.params.typeId;
		    		scope.gadgetService.launchCaseDetailsModal(caseInstanceId, caseTypeID);
		    	}
		    }
	  	});
	 
	 var collapseLMProcessNodes = function(nodes, instanceId) {
			var tempNodes = new Array();
			for ( var i in nodes) {
				if (nodes.hasOwnProperty(i)) {
					var node = nodes[i];
					if (node.instanceId == instanceId) {
						node._collapsed = true;
					}
					if (typeof node != 'undefined') {

						var isDescendent = false;
						if (node.instanceId != instanceId) {
							isDescendent = isDecendentOfLMProcessInstance(
									node.instanceId, instanceId);// checks of node.id
																	// is descendent of
																	// taskid
						}
						if (node.parentInstanceId != instanceId && !isDescendent) {
							tempNodes.push(node);
						}
					}
				}
			}
			return tempNodes;
		};
		var isDecendentOfLMProcessInstance = function(childId, parentId) {
			if (typeof dataGridView[childId] == "undefined") {
				return false;
			}
			if (childId == parentId) {
				return true;
			} else {
				return isDecendentOfLMProcessInstance(
						dataGridView[childId].parentInstanceId, parentId);
			}

		};
	 
	 
		 grid.onMouseEnter.subscribe(function(e, args) {
	         var mouseOverCell = grid.getCellFromEvent(e)
	         var row = mouseOverCell.row
	         var item = dataView.getItem(row);
	         if(jQuery(grid.getCellNode(mouseOverCell.row,mouseOverCell.cell)).closest(".slick-row ").find(".caret-lg").length>0){
	        	 jQuery(grid.getCellNode(mouseOverCell.row,mouseOverCell.cell)).closest(".slick-row ").find(".caret-lg").show();
	         };
	         //do whatever
	     });
		 grid.onMouseLeave.subscribe(function(e, args) {
	         var mouseLeaveCell = grid.getCellFromEvent(e)
	         var row = mouseLeaveCell.row
	         var item = dataView.getItem(row);
	         if(jQuery(grid.getCellNode(mouseLeaveCell.row,mouseLeaveCell.cell)).closest(".slick-row ").find(".caret-lg").length>0){
	        	 jQuery(grid.getCellNode(mouseLeaveCell.row,mouseLeaveCell.cell)).closest(".slick-row ").find(".caret-lg").hide();
	         };
	         //do whatever
	     });
}

var handleLMActionsMenuDisplay=function(grid,args,scope,element,eventCell,permission,source,clickedCell ){
	var lmContainer = jQuery(args.grid.getActiveCellNode()).closest(".lm-container")
	if(lmContainer.length == 0){
		lmContainer = element.closest(".lm-container");
	}
	var settingsDropdown = lmContainer.find(".dropdown-menu-lm");
	var viewport = lmContainer.find('.slick-viewport').parent();
	var actionMenu = viewport.find('.LMactionsMenu');
	//hide the settings menu if already visible
	if(settingsDropdown.is(':visible')){
		settingsDropdown.hide();
	}
	//remove action menu if present
	actionMenu.remove();
    grid.setActiveCell(eventCell.row,eventCell.cell);
    var cellPos = grid.getActiveCellPosition();
    var menuPosTop = args.row * 30 + 30;
    var menuPosLeft = cellPos.left - grid.getGridPosition().left;
    //console.debug(cellPos);
    var taskId = args.grid.getActiveCellNode().children[0].getAttribute("taskid");
    var status = args.grid.getActiveCellNode().children[0].getAttribute("status");
    var uuid = lmContainer.closest("[uuid]").attr("uuid");
    if(source == CLMSourceConstants.CLM_CASETYPE || source == CLMSourceConstants.KL_CASETYPE || source == CLMSourceConstants.CLM_CUSTOM_SEARCH)
    	var menuContent = getCLMActionsMenuContent(permission, scope, taskId);
    else
    	var menuContent = getLMActionMenuContent(taskId, permission, scope, status,source,true,uuid,scope.utilService.isDefined(grid.getData().getItemByIdx(eventCell.row).delegatedFromList) && scope.utilService.isDefined(grid.getData().getItemByIdx(eventCell.row).delegatedToList),grid.getData().getItemByIdx(eventCell.row).acceptedByList);
    var elm = jQuery(menuContent);
    
    viewport.css('overflow','visible');
    viewport.append(elm);
    //get current action menu
    actionMenu = lmContainer.find('.LMactionsMenu');
    if(clickedCell.children[0].getAttribute("source")==TLMSourceConstants.TLM_INBOX){
    	actionMenu.find(".dropdown-menu").addClass("dropdown-menu-right");
		elm.css("top", menuPosTop);
		elm.css("left", menuPosLeft+32);
	}else if(clickedCell.children[0].getAttribute("source")==TLMSourceConstants.TLM_TASKTYPE_EXPANDED){
		actionMenu.find(".dropdown-menu").addClass("dropdown-menu-right");
		elm.css("top", menuPosTop);
		elm.css("left", menuPosLeft+32);
	}else if(clickedCell.children[0].getAttribute("source")==TLMSourceConstants.TLM_TASK_DETAILS_CHILD_TASKS){
		actionMenu.find(".dropdown-menu").addClass("dropdown-menu-right");
		elm.css("top", menuPosTop);
		elm.css("left", menuPosLeft+132+jQuery('#taskDetailModal').position().left);
	}else{
		 elm.css("top", menuPosTop);
		 if(scope && scope.config && scope.config.params && scope.config.params.actionMenuOrientation == ACTION_MENU_ORIENTATION.RIGHT){
			 elm.css("left", menuPosLeft+170);
		 } else {
			 elm.css("left", menuPosLeft+5); 
		 }
	}
    actionMenu.dropdown('toggle');	
	if(source == CLMSourceConstants.CLM_CASETYPE || source == CLMSourceConstants.KL_CASETYPE || source == CLMSourceConstants.CLM_CUSTOM_SEARCH)
		handleCLMPermissions(permission,scope,element,grid);
	else
		handleLMPermissions(permission,scope,element,grid);
    setTimeout(function () {
    	actionMenu.addClass('open'); // make sure to open the dropdown, delayed so it really open after it's fully created
    }, 50);
}

function canViewAcceptButtonLM(scope, acceptForPermission, acceptedByList) {
	var viewAcceptButton = false;
	if (acceptForPermission) {
		if (acceptedByList) {
			viewAcceptButton = true;
			if(!scope.utilService.isTrue(scope.config.params.showAcceptMultipleTimes)){
				viewAcceptButton = false;
			} else {
				if (Object.prototype.toString.call(acceptedByList) === '[object Array]') {
					if (acceptedByList.toString().toLowerCase().indexOf(scope.sharedService.currentUser.toLowerCase()) >= 0) {
						viewAcceptButton = false;
					} else {
						if (acceptedByList.toString().toLowerCase() == scope.sharedService.currentUser.toLowerCase()) {
							viewAcceptButton = false;
						}
					}
				} else {
					if (acceptedByList.toString().toLowerCase() == scope.sharedService.currentUser.toLowerCase()) {
						viewAcceptButton = false;
					}
				}
			} 
		} else {
			viewAcceptButton = true;
		}
	}
	return viewAcceptButton;
}

function getLMActionMenuContent(taskId, permission, scope, status,source, includeTarget,uuid,isDelegated,acceptedByList){
	resolvePermissionsLMForTaskActions(permission, scope, status, source);
	
	var menuContent = "";
	var submenuPositionClass = "";
	if(scope && scope.config && scope.config.params && scope.config.params.actionMenuOrientation == ACTION_MENU_ORIENTATION.LEFT){
		submenuPositionClass = BC_CSS.ACTION_SUBMENU.LEFT;
	} else {
		submenuPositionClass = BC_CSS.ACTION_SUBMENU.RIGHT;
	}
	if(includeTarget){
		menuContent+='<div id="LMactionsMenu" class="dropdown LMactionsMenu tlm-source" source="'+source+'" style="position:absolute; z-index:1000;">';
		menuContent+='<a class="dropdown-toggle" data-toggle="dropdown" href="#"></a>' ;
	}
	
	menuContent += '<ul class="dropdown-menu dropdown-menu-tlm tlm-actions '+ submenuPositionClass + '" role="menu" origin="row-tlm-menu" aria-labelledby="dropdownMenu_actions">';
		menuContent += '<li role="presentation" class="dropdown-header">'+LabelConstants.ACTIONS+'</li>';
		menuContent += '<li role="presentation" class="divider"></li>';
		if(scope.resumePermission){
			menuContent = menuContent + '<li role="presentation"><a role="menuitem" tabindex="-1"  class="resume cp" taskId="'+taskId+'">'+LabelConstants.RESUME+'</a></li>';
		}		
		if(scope.suspendPermission){
			menuContent = menuContent + '<li role="presentation"><a role="menuitem" tabindex="-1"  class="suspend cp" taskId="'+taskId+'">'+LabelConstants.SUSPEND+'</a></li>';
		}
		if(scope.assignPermission){
			menuContent += '<li role="presentation"><a role="menuitem" tabindex="-1"  class="assignTo  cp" taskId="'+taskId+'" >'+LabelConstants.ASSIGNTO+'</a></li>';
		}
		if(canViewAcceptButtonLM(scope, scope.acceptForPermission, acceptedByList)){
			menuContent += '<li role="presentation"><a role="menuitem" tabindex="-1"  class="acceptFor cp" taskId="'+taskId+'" >'+LabelConstants.ACCEPTFOR+'</a></li>';
			menuContent += '<li role="presentation"><a role="menuitem" tabindex="-1"  class="accept cp" taskId="'+taskId+'" >'+LabelConstants.ACCEPT+'</a></li>';
		}
		if(scope.resubmitPermission){
			menuContent += '<li role="presentation"><a role="menuitem" tabindex="-1"   class="resubmitTask cp" taskId="'+taskId+'">'+LabelConstants.RESUBMIT+'</a></li>';
		}		
		if(scope.setStatusPermission){
			menuContent += '<li class="dropdown-submenu"><a tabindex="-1"   class="setStatus cp" taskId="'+taskId+'">'+LabelConstants.SETSTATUS+'</a>'+
			'<ul class="dropdown-menu">';
			if(scope.activePermission){
				menuContent += '<li><a tabindex="-1"   class="setStatusActive cp" taskId="'+taskId+'">'+LabelConstants.ACTIVE+'</a></li>';
			}
			if(scope.cancelPermission){
				menuContent += '<li><a tabindex="-1"   class="setStatusCancelled cp" taskId="'+taskId+'">'+LabelConstants.CANCELLED+'</a></li>';
			}
			if(scope.completePermission){
				menuContent += '<li><a tabindex="-1"   class="setStatusCompleted cp" taskId="'+taskId+'">'+LabelConstants.COMPLETED+'</a></li>';
			}
			if(scope.errorPermission){
				menuContent +='<li><a tabindex="-1"   class="setStatusError cp" taskId="'+taskId+'">'+LabelConstants.ERROR+'</a></li>';
			}
			if(scope.expiredPermission){
				menuContent +='<li><a tabindex="-1"   class="setStatusExpired cp" taskId="'+taskId+'">'+LabelConstants.EXPIRED+'</a></li>';
			}
			if(scope.suspendPermission){
				menuContent +='<li><a tabindex="-1"   class="setStatusSuspended cp" taskId="'+taskId+'">'+LabelConstants.SUSPENDED+'</a></li>';
			}
			if(scope.scheduledPermission){
				menuContent +='<li><a tabindex="-1"   class="setStatusScheduled cp" taskId="'+taskId+'">'+LabelConstants.SCHEDULED+'</a></li>';
			}
			menuContent +='</ul></li>';
		}
		
		if(scope.deletePermission){
			menuContent += '<li role="presentation"><a role="menuitem" tabindex="-1"  class="deleteTask cp" taskId="'+taskId+'">'+LabelConstants.DELETE+'</a></li>';
		}
		if(scope.delegatePermission){
			menuContent += '<li role="presentation"><a role="menuitem" tabindex="-1"  class="delegateTask cp"  taskId="'+taskId+'">'+LabelConstants.DELEGATE+'</a></li>';
		}
		if(scope.removeDelegatePermission && isDelegated){
			menuContent += '<li role="presentation"><a role="menuitem" tabindex="-1"  class="removeDelegatedTask cp"  taskId="'+taskId+'">'+LabelConstants.REMOVEDELEGATION+'</a></li>';
		}		
		if(scope.createCollaborationPermission){
			menuContent += '<li role="presentation" class="divider"></li>';
			menuContent = menuContent +'<li role="presentation"><a role="menuitem" tabindex="-1"   class="child-task-create cp" source="'+source+'" taskId="'+taskId+'">'+LabelConstants.CREATEINSTANTTASK+'</a></li>';
		}
		if(scope.canCreateGroupTask && status != "completed") {
			menuContent = menuContent +'<li role="presentation" ><a role="menuitem" tabindex="-1"   class="group-task-create cp" source="'+source+'" taskId="'+taskId+'" uuid="'+ uuid 
			+ '" defaultColumnValue="'+ scope.defaultColumnValue +'">'+LabelConstants.TODOLIST+'</a></li>';
		}
		
		/*menuContent = menuContent +'<li><a  data-ng-click="setLandingPage();$event.stopPropagation();" class="cp">Set This Task As Landing Page</a></li>';*/
		
		menuContent += '</ul>';
		menuContent += '</div>    ';
		
		return menuContent;
	
} 


var setLMTaskDataForTreeGrid=function(row,taskInfo,currentUser,source, scope){
	row.id = taskInfo.id;
	row.name=taskInfo.name;
	row.currentUser = currentUser;
	row.source = source;
	row.status=taskInfo.status;
	row.collaborationProcessID=taskInfo.collaborationProcessID;
	row.collaborationStepID=taskInfo.collaborationStepID;
	row.createdBy=taskInfo.createdBy;
	row.createdByDisplay=taskInfo.createdByDisplay;
	row.showAcceptMultipleTimes=scope.config.params.showAcceptMultipleTimes
	if(taskInfo.taskScheduleDate){//adding task schedule date, if present
		row.taskScheduleDate=taskInfo.taskScheduleDate;
	}
	if(taskInfo.inboxName){
		row.inboxName=taskInfo.inboxName;
	}
	
	if(typeof taskInfo.assignedToList != "undefined"){
		row.assignedToList="";
		
		if( Object.prototype.toString.call( taskInfo.assignedToList ) === '[object Array]' ) {
			taskInfo.assignedToList.each(function(val){
				row.assignedToList+=val+", ";
			});
			row.assignedToList = row.assignedToList.substring(0, row.assignedToList.length - 2);
		}else{
			row.assignedToList=taskInfo.assignedToList;
		}
	}
	
	if(typeof taskInfo.assignedToDisplayList != "undefined"){
		row.assignedToDisplayList=taskInfo.assignedToDisplayList;
	}

	if(typeof taskInfo.acceptedByList != "undefined"){
		row.acceptedByList=taskInfo.acceptedByList;
	}
	
	if(typeof taskInfo.acceptedByDisplayList != "undefined"){
		row.acceptedByDisplayList=taskInfo.acceptedByDisplayList;
	}
	
	if(taskInfo.delegatedFromList){
		row.delegatedFromList=taskInfo.delegatedFromList;
	}
	
	if(taskInfo.delegatedFromDisplayList){
		row.delegatedFromDisplayList=taskInfo.delegatedFromDisplayList;
	}

	if(taskInfo.delegatedToList){
		row.delegatedToList=taskInfo.delegatedToList;
	}
	if(taskInfo.delegatedToDisplayList){
		row.delegatedToDisplayList=taskInfo.delegatedToDisplayList;
	}

	
	//var createdDate = moment(taskInfo.createdDate).format('MM-DD-YYYY, h:mm:ss a');
	row.createdDate=taskInfo.createdDate;
	
	row.customTaskID=taskInfo.customTaskID;
	row.description=taskInfo.description;
	row.lastAcceptedBy=taskInfo.lastAcceptedBy;
	row.lastAcceptedByDisplay=taskInfo.lastAcceptedByDisplay;
	row.lastModifiedBy=taskInfo.lastModifiedBy;
	row.lastModifiedByDisplay=taskInfo.lastModifiedByDisplay;
	row.lastModifiedDate=taskInfo.lastModifiedDate;
	if(taskInfo.m_parentTaskID==0){
		row.m_parentTaskID="-";
	}else{
		row.m_parentTaskID=taskInfo.m_parentTaskID;
	}
	row.pendingUpdates=taskInfo.pendingUpdates;
	row.priority=scope.sharedService.getPriorityLocalizedString(taskInfo.priority);
	row.childTaskCount=parseInt(taskInfo.childTaskCount);
	row.processIteration=taskInfo.processIteration;
	row.stepIteration=taskInfo.stepIteration;
	row.taskDefinitionURI=taskInfo.taskDefinitionURI;
	row.taskTypeId=taskInfo.taskTypeId;
	row.versionNumber=taskInfo.versionNumber;
	if(taskInfo.isMandatory=="1"){
		row.isMandatory = scope.sharedService.i18n.SBPCORI1021;
	}
	else{
		row.isMandatory = scope.sharedService.i18n.SBPCORI1022;
	}
	if(taskInfo.collaborationProcessID){
		row.hasCollaborationTask = true;
	}
	if(taskInfo.expireDate){
		row.expireDate = taskInfo.expireDate;
	}
	if( typeof taskInfo.taskType !="undefined"){
		row.taskTypeName=taskInfo.taskType.taskTypeName;
		row.taskAppName= taskInfo.taskType.taskAppName;
	}
	//Business Data
	if (taskInfo.taskData) {
		var taskDataArray = taskInfo.taskData.entry;
		if (taskDataArray) {
			if (taskDataArray.length) {
				taskDataArray
						.each(function(taskBusinessDataElement) {
							if(taskBusinessDataElement.value){
								if(taskBusinessDataElement.value['@type']=='xs:unsignedShort' && taskBusinessDataElement.value.$){
									//Fix for SBP-2044
									row[taskBusinessDataElement.key.$] = String.fromCharCode(taskBusinessDataElement.value.$);
								} else {
									row[taskBusinessDataElement.key.$] = taskBusinessDataElement.value.$;
								}
							}else{
								row[taskBusinessDataElement.key.$] = '';
							}
						});
			} else {
				if(taskDataArray.value){
					if(taskDataArray.value['@type'] == 'xs:unsignedShort' && taskDataArray.value.$){
						//Fix for SBP-2044
						row[taskDataArray.key.$] = String.fromCharCode(taskDataArray.value.$);
					} else {
						row[taskDataArray.key.$] = taskDataArray.value.$;	
					}
				}else{
					row[taskDataArray.key.$] = '';
				}
			}
		}
	}

	//Add defaultTaskColumn based on the taskTypeDefaultId user preference
	if(scope){
		if(scope.tlmDefaultColumnValue == "taskId"){
			row["taskTypeDefaultValue"] = taskInfo.id;
		}else if(scope.tlmDefaultColumnValue == "taskName"){
			if(!taskInfo.name || taskInfo.name=="")
				row["taskTypeDefaultValue"] = taskInfo.id;
			else
				row["taskTypeDefaultValue"] = taskInfo.name;
		}else if(scope.tlmDefaultColumnValue == "customId"){
			if(!taskInfo.customTaskID || taskInfo.customTaskID=="")
				row["taskTypeDefaultValue"] = taskInfo.id;
			else	
				row["taskTypeDefaultValue"] = taskInfo.customTaskID;
		}
	}
	
	// commenting out for time being
	//Add defaultTaskColumn based on the taskTypeDefaultId user preference
/*	if(scope){
		if(scope.userPreferences.taskTypeDefaultId == "taskId"){
			row["taskTypeDefaultValue"] = taskInfo.id;
		}else if(scope.userPreferences.taskTypeDefaultId == "taskName"){
			if(!taskInfo.name || taskInfo.name=="")
				row["taskTypeDefaultValue"] = taskInfo.id;
			else
				row["taskTypeDefaultValue"] = taskInfo.name;
		}else if(scope.userPreferences.taskTypeDefaultId == "customId"){
			if(!taskInfo.customTaskID || taskInfo.customTaskID=="")
				row["taskTypeDefaultValue"] = taskInfo.id;
			else	
				row["taskTypeDefaultValue"] = taskInfo.customTaskID;
		}
	}*/
	//Add defaultTaskColumn based on the taskTypeDefaultId user preference
	
	return row;
	
};

var getPriorityName = function(priority){
	var priorityName;
	if(priority==0){
		priorityName = 'None';
	}
	else if(priority==1){
		priorityName = '1-Critical';
	}
	else if(priority==2){
		priorityName = '2-High';
	}
	else if(priority==3){
		priorityName = '3-Medium';
	}
	else if(priority==4){
		priorityName = '4-Low';
	}else{
		priorityName = 'Priority';
	}
	return priorityName;
};

var initCap = function(text){
	if(text && text.length>1){
		var initCapText = text.charAt(0).toUpperCase() + text.substr(1);
		return initCapText;
	}
	return text;
}

var smartTrunc =function truncate(text,maxLength) {
    if (text.length > maxLength && text.length >5) {
        var startText = text.substring(0,  Math.ceil((maxLength-3)/2));
        var endText = text.substring(text.length - Math.floor((maxLength-3)/2), text.length);
        return startText + '...' + endText;
    }else if(maxLength <=3){
    	return "...";
    }
    return text;
}

function findDifferences(oldObject, newObject) {
	var prefs = new Array();
	for(var newKey in newObject){
		if(newObject.hasOwnProperty(newKey)){
			for(var oldKey in oldObject){
				if (oldObject.hasOwnProperty(oldKey)&& newKey == oldKey) {
					if (Object.prototype.toString.call(newObject[newKey]) == '[object Array]'
						&& !(newObject[newKey].equals(oldObject[oldKey])) ) {
						prefs[newKey] = newObject[newKey];
					}else if(Object.prototype.toString.call(newObject[newKey]) != '[object Array]'){
						if(newObject[newKey] != oldObject[oldKey]){
							prefs[newKey] = newObject[newKey];
						}
					}
				}
			}
		}
	}
	return prefs;
}




var getPriorityColor = function(priorityName) {
	var priorityColor;
	if (priorityName == 'None') {
		priorityColor = CSSConstants.PRIORITY_NONE;
		
	} else if (priorityName == '1-Critical') {
		priorityColor = CSSConstants.PRIORITY_CRITICAL;
		
	} else if (priorityName == '2-High') {
		priorityColor = CSSConstants.PRIORITY_HIGH;
		
	} else if (priorityName == '3-Medium') {
		priorityColor = CSSConstants.PRIORITY_MEDIUM;
		
	} else if (priorityName == '4-Low') {
		priorityColor = CSSConstants.PRIORITY_LOW;
		
	} else if (priorityName == 'Priority') {
		priorityColor = CSSConstants.PRIORITY_NONE;
		
	} else {
		priorityColor = CSSConstants.PRIORITY_NONE;
		
	}
	return priorityColor;
};


function getInboxLMColumnFormatter(col,row, cell, value, columnDef, dataContext){

	var spacer = "<span style='display:inline-block;height:1px;width:" + (15 * dataContext["indent"]+15) + "px'></span>";
	col = col+spacer;
	
	if (dataContext.id!= null&& typeof value !='undefined') {
		var taskTypeName = dataContext.taskTypeName.replace(/ /g,'');
		 /* col += '<a href="#/inbox/'
			  +dataContext.taskTypeId+'/'
			  +dataContext.inboxName
			  +'/taskDetail/'
			  +dataContext.id+'/'
			  +dataContext.taskAppName+'/'
			  +taskTypeName+'/?tab=1" celltype="taskIdCell" class="task-detail grid-clickable"  target="_self" taskId="'+dataContext.id+'">'+value+"</a>";*/
		  col += "<a class='taskInstanceId cp' taskInstanceId='" + dataContext.id + "' taskTypeId='" +dataContext.taskTypeId + "'>"+value+"</a>";
	}
	return col;
}

function getLMColumnFormatter(col,row, cell, value, columnDef, dataContext,source){

	var indent =0;
	if(dataContext && dataContext["indent"]){
		indent = dataContext["indent"];
	}
	if(!dataContext.isSearch && dataContext.childTaskCount && dataContext.childTaskCount > 0 ){
		if(dataContext._collapsed!=null){
		  var spacer = "<span style='display:inline-block;height:1px;width:" + (15 * indent) + "px'></span>";
  		  if (!dataContext._collapsed) {
				       col =col+spacer + " <span class='toggle collapse'></span>&nbsp;";
				  }else{
					  col = col+spacer + " <span class='toggle expand'></span>&nbsp;";
				  }  
		  }else{
			  var spacer = "<span style='display:inline-block;height:1px;width:" + (15 * indent+15) + "px'></span>";
			  col = col+spacer;
		  }
	}else{
		var spacer = "<span style='display:inline-block;height:1px;width:" + (15 *indent +15) + "px'></span>";
		col = col+spacer;
	}
	var showChildTasks = false;
	if(dataContext.childTaskCount>0){
		showChildTasks=true;
	}
	if(dataContext.childTaskCount && dataContext.childTaskCount > 0 && source!=TLMSourceConstants.KL_TASKTYPE){
		value = value + " ("+dataContext.childTaskCount+")";
	}
	if (dataContext.id!= null&& typeof value !='undefined') {
			
		var rootService = new RootService();
		var selTab = "tab=2";
		/*if(rootService.userPreferences.selectedTDTab == TAB_CONSTANTS.TD_SUMMARY){
			selTab = "tab=1";
		}else if(rootService.userPreferences.selectedTDTab == TAB_CONSTANTS.TD_BUSINESS_DATA){
			selTab = "tab=2";
		}*/
		  //col += '<a href="#/taskDetail/'+dataContext.id+'/'+dataContext.taskAppName+'/'+dataContext.taskTypeName+'/?' +selTab + '&showChildTasks='+showChildTasks+'" celltype="taskIdCell" class="task-detail grid-clickable"   target="_self" taskId="'+dataContext.id+'">'+value+"</a>";
		col += "<a class='taskInstanceId cp' taskInstanceId='" + dataContext.id + "' taskTypeId='" + dataContext.taskTypeId + "'>"+value+"</a>";
	}
	return col;
}

function getLMColumnFormatterForProcess(col,row, cell, value, columnDef, dataContext,source){
	var indent =0;
    if(dataContext && dataContext["indent"]){
                    indent = dataContext["indent"];
    }
	var rootService = new RootService();
	var selTab = "tab=1";
	if(rootService.userPreferences.selectedPDTab == TAB_CONSTANTS.PD_SUMMARY){
		selTab = "tab=1";
	}else if(rootService.userPreferences.selectedPDTab == TAB_CONSTANTS.PD_DIAGRAM){
		selTab = "tab=2";
	}
	
	 var spacer = "<span style='display:inline-block;height:1px;width:" + (15 * indent) + "px'></span>";
     if(dataContext.childCount&&dataContext.childCount>0){
         if(dataContext._collapsed!=null){
	           var spacer = "<span style='display:inline-block;height:1px;width:" + (15 * indent) + "px'></span>";
	           if (!dataContext._collapsed) {
	               col =col+spacer + " <span class='toggle collapse vam plm-exp-collapse'></span>&nbsp;";
	           }else{
                   var expandClass = (dataContext.childCount > 200) ? "expand-disabled" : "expand";
                   col = col+spacer + " <span class='toggle " + expandClass +" vam plm-exp-collapse'></span>&nbsp;";
	           } 
           }else{
               var spacer = "<span style='display:inline-block;height:1px;width:" + (15 * indent+15) + "px'></span>";
               col = col+spacer;
           }
         col+='('+dataContext.childCount+')  ';
     }else{
         var spacer = "<span style='display:inline-block;height:1px;width:" + (15 *indent +15) + "px'></span>";
         col = col+spacer;
     }
     //col += '<a href="#/details/process/'+dataContext.instanceId+'/?'+selTab+'&modelId='+dataContext.processKey+'" celltype="taskIdCell" class="task-detail grid-clickable"  target="_self" taskId="'+dataContext.id+'" processKey="'+dataContext.processKey+'">'+value+"</a>";
     col += "<a class='processInstanceId cp' modelType='" +dataContext.modelType +"' deployVersion='" +dataContext.deployVersion +"' status='" + dataContext.status + "' instanceId='" + dataContext.instanceId +"'>" + dataContext.customId+"</a>";
     return col;
}

function resolvePermissionsLMForTaskActions(permission, scope, status, source){
	scope.suspendPermission = false;
	scope.resumePermission = false;
	scope.activePermission = false;
	scope.cancelPermission = false;
	scope.completePermission = false;
	scope.errorPermission = false;
	scope.deletePermission = false;
	scope.expiredPermission = false;
	scope.resubmitPermission = false;
	scope.delegatePermission = false;
	scope.assignPermission = false;
	scope.acceptForPermission = false;	
	scope.createCollaborationPermission = false;
	scope.removeDelegatePermission = false;

	scope.setStatusPermission = true;
	
	//if(source == TLMSourceConstants.TLM_INBOX){
		if(permission.delegate){
			scope.delegatePermission = true;
			scope.removeDelegatePermission = true;
		}
		//return;
	//}
	
	if (permission["delete"]) {
		scope.deletePermission = true;
	}
	
	if(permission.createcollaboration && status != "completed"){
		scope.createCollaborationPermission = true;
	}
	
	if(status == "cancelled" || status == "completed" || status == "expired"){
		scope.setStatusPermission = false;
		scope.removeDelegatePermission = false;
		scope.delegatePermission = false;
		return;
	}
	
	if (permission.suspend
			&& (status == 'active' || status == 'resubmitted')) {
		scope.suspendPermission = true;
	}

	
	if (permission.suspend
			&& (status == 'new')) {
		scope.suspendPermission = true;
		scope.activePermission = true;
	}
	
	if (permission.resume
			&& status == 'suspended') {
		scope.resumePermission = true;
		scope.activePermission = true;
		scope.cancelPermission = true;
		scope.errorPermission = true;
	}
	if (permission.cancel
			&& (status == 'active' || status == 'resubmitted')) {
		scope.cancelPermission = true;
	}
	if (permission.complete
			&& (status == 'active' || status == 'resubmitted' || status == 'error')) {
		scope.completePermission = true;
	}
	if (status == 'active' || status == 'resubmitted') {
		scope.errorPermission = true;
		scope.expiredPermission = true;
	}	

	if(permission.resume && (status == 'active' || status == 'resubmitted')){
		scope.resubmitPermission = true;
	}
	if(permission.delegate){
		scope.delegatePermission = true;
	}
	
	if (!(scope.activePermission || scope.cancelPermission
			|| scope.completePermission
			|| scope.errorPermission || scope.expiredPermission || scope.suspendPermission)) {
		scope.setStatusPermission = false;
	}
	if(permission.assign){
		scope.assignPermission = true;		
	}
	if(permission.accept && status != 'scheduled'){		
		scope.acceptForPermission = true;
	}
}


function handleLMPermissions(permission,scope,element,grid){
	if(permission==null){
		return;
	}
	//Task SUSPEND PERMISSION
	if(permission.suspend){
		handleLMActions(".suspend",grid,scope,'suspend',"");
	}else{
		jQuery(".suspend").unbind("click").click(function() {
			var alertMessage=MessageConstants.NO_PERMISSION_SUSPEND_TASKS;		
			scope.partialsLoaderService.launchAlertBox(alertMessage);
		});
	}
	
	//Task RESUME PERMISSION
	if(permission.resume){
		handleLMActions(".resume",grid,scope,'resume',"");
	}else{
		jQuery(".resume").unbind("click").click(function() {
			var alertMessage=MessageConstants.NO_PERMISSION_RESUME_TASKS;			
			scope.partialsLoaderService.launchAlertBox(alertMessage);
		});
	}
	
	//New Collaboration Task Create Dialog Launch
	if(permission.createcollaboration){
		jQuery(".child-task-create").unbind("click").click(function() {
				var source= jQuery(this).attr("source");
				var taskId = jQuery(this).attr('taskId');
				if(!taskId){
					var taskIds = getSelectedTaskIdsLM(grid);
					if(typeof taskIds != 'undefined' && taskIds.length != 0){
						taskId = taskIds[0];
					}else{
						var alertMessage=MessageConstants.SELECT_TASK_CREATE_CHILD;			
						scope.partialsLoaderService.launchAlertBox(alertMessage);
						return;
					}					
				}
				scope.gadgetService.createNewCollaborationTask(taskId,PARAM_CONSTANTS.EMPTY,scope);
		});
		jQuery(".group-task-create").unbind("click").click(function() {
		//group-task-create
			var source= jQuery(this).attr("source");
			var taskId = jQuery(this).attr('taskId');
			var uuid = jQuery(this).attr('uuid');
			var defaultColumnValue = jQuery(this).attr('defaultColumnValue');
			var payload = {'taskId':taskId,'defaultColumnValue':defaultColumnValue};
			if(!taskId){
				var taskIds = getSelectedTaskIdsLM(grid);
				if(typeof taskIds != 'undefined' && taskIds.length != 0){
					taskId = taskIds[0];
					var taskTypeDefaultId = scope.tlmDefaultColumnValue;
					var taskData = grid.getData().getItem(grid.getSelectedRows());
					defaultColumnValue = (taskTypeDefaultId ==  TASK_ID_DISPLAY_CONSTANT.TASK_NAME && taskData.name && taskData.name.trim().length > 0) ?  taskData.name : 
						(taskTypeDefaultId == TASK_ID_DISPLAY_CONSTANT.CUSTOM_ID && taskData.customTaskID != undefined && taskData.customTaskID.trim().length > 0) ?
								taskData.customTaskID : taskData.id;
					payload.defaultColumnValue = defaultColumnValue;
					payload.taskId = taskId;
				}else{
					var alertMessage=MessageConstants.SELECT_TASK_TODO_LIST;			
					scope.partialsLoaderService.launchAlertBox(alertMessage);
					return;
				}					
			}
			scope.gadgetService.launchCreateGroupTaskModal(payload,false,uuid,scope);
		});
	}else{
		jQuery(".child-task-create").click(function() {
			var alertMessage=MessageConstants.NO_PERMISSION_CREATE_TODOLIST;			
			scope.partialsLoaderService.launchAlertBox(alertMessage);
		});
	}
	if(permission.modifyinfo){
		handleLMActions(".setStatusActive",grid,scope,'setStatus',"active");	
	}
	
	if(permission.complete){
		
		handleLMActions(".setStatusCompleted",grid,scope,'setStatus',"completed");
	}
	if(permission.cancel){
		handleLMActions(".setStatusCancelled",grid,scope,'setStatus',"cancelled");
	}
	
	if(permission.modifyinfo){
		handleLMActions(".setStatusError",grid,scope,'setStatus',"error");
	}
	
	if(permission.modifyinfo){
		handleLMActions(".setStatusExpired",grid,scope,'setStatus',"expired");
	}
	
	if(permission.modifyinfo){

		handleLMActions(".setStatusSuspended",grid,scope,'setStatus',"suspended");
	}
	if(permission.modifyinfo){

		handleLMActions(".setStatusScheduled",grid,scope,'setStatus',"scheduled");
	}
	
	if(permission["delete"]){
		handleLMActions(".deleteTask",grid,scope,'delete',"");
	}
	
	handleLMActions(".removeDelegatedTask",grid,scope,'removeDelegate',"");
	
	if(permission.resume){
		handleLMActions(".resubmitTask",grid,scope,'resubmit',"");	
	}
	
	jQuery(".assignTo").unbind("click");
	jQuery(".assignTo").bind("click", function(event) {
		var source = jQuery(this).closest(".tlm-source").attr("source");				
		var taskId = getTaskId(jQuery(this), grid);			
		if(scope.sharedService.getUserPreferenceByName("peoplePickerClassicView") == "true" || scope.sharedService.getUserPreferenceByName("peoplePickerClassicView") == true){
			scope.peoplePickerService.launchBCPeoplePicker(scope.peoplePickerTemplateURL,taskId,scope.PEOPLE_PICKER_SOURCE_CONSTANT.ASSIGN_TO,scope,source);
		}else{
			scope.gadgetService.launchPeoplePicker(scope, taskId, scope.gadgetService.assignToApplyCallback, source);
		}
	});
	
	jQuery(".acceptFor").unbind("click");
	jQuery(".acceptFor").bind("click", function(){
		var source = jQuery(this).closest(".tlm-source").attr("source");
		var taskId = getTaskId(jQuery(this), grid);
		if(scope.sharedService.getUserPreferenceByName("peoplePickerClassicView") == "true" || scope.sharedService.getUserPreferenceByName("peoplePickerClassicView") == true){
			scope.peoplePickerService.launchBCPeoplePicker(scope.peoplePickerTemplateURL,taskId,scope.PEOPLE_PICKER_SOURCE_CONSTANT.ACCEPT_FOR,scope,source);
		}else{
			scope.gadgetService.launchAcceptForPeoplePicker(scope, taskId, scope.gadgetService.acceptForApplyCallback, source);
		}	
	 });	
	
	jQuery(".accept").unbind("click").bind("click",function(){
		var source = jQuery(this).closest(".tlm-source").attr("source");
		var taskId = getTaskId(jQuery(this), grid);

		var dialogMessage = MessageConstants.ACCEPT_TASK_ACTION.replace("{0}", taskId);
		
		scope.partialsLoaderService.launchConfirmDialog(dialogMessage,function(){
			acceptTask(scope,taskId,source);
			var treeObject = scope.gadgetService.listManagementUtilService.modifyTreegridRowListManagement(scope.lmService.getCachedGridRows(source, scope.config.params.typeId),taskId,'lastAcceptedBy',scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CUURENT_USER_ID),scope);
			scope.gadgetService.listManagementUtilService.updateGridAndFireEventsListManagement(scope, treeObject, taskId);
		});
	});	
	
	jQuery(".delegateTask").unbind("click");
	jQuery(".delegateTask").bind("click", function(event){
		var source = jQuery(this).closest(".tlm-source").attr("source");
		var taskId = getTaskId(jQuery(this), grid);	
		if(scope.sharedService.getUserPreferenceByName("peoplePickerClassicView") == "true" || scope.sharedService.getUserPreferenceByName("peoplePickerClassicView") == true){
			scope.peoplePickerService.launchBCPeoplePicker(scope.peoplePickerTemplateURL,taskId,scope.PEOPLE_PICKER_SOURCE_CONSTANT.DELEGATE,scope,source,PARAM_CONSTANTS.EMPTY,PARAM_CONSTANTS.EMPTY,{"multiselect":'false'});
		}else{
			scope.gadgetService.launchBasicDelegatePeoplePicker(scope, taskId, scope.gadgetService.basicDelegateApplyCallback, source);
		}
	});
	
	
	function getTaskId(elemRef, grid){
		var taskId;		
		if(elemRef.closest(".dropdown-menu-lm").attr("origin")=="global-lm-menu"){
			taskId = getSelectedTaskIdsLM(grid);
		}else{
			taskId = elemRef.attr("taskId");			
		}
		return taskId;
	}	
}

function handleCLMPermissions(permission,scope,element,grid){
	console.info("TaskUtil:CORE\t"+LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","handleCLMPermissions"));
	// As of now handling only Global Actions
	handleCaseGlobalActions(".claim", grid, scope, CASE_ACTION_CONSTANTS.BULK_ACTION_CLAIM);
	handleCaseGlobalActions(".assignedToCLM", grid, scope, CASE_ACTION_CONSTANTS.BULK_ACTION_ASSIGNED_TO);
	
	if(permission==null){
		return;
	}
	//Task SUSPEND PERMISSION
	
	for(var i in permission){
		if(permission.hasOwnProperty(i) && scope.caseService.caseActionObjects[i]){
			handleCaseActions("."+scope.caseService.caseActionObjects[i].actionId, scope,element,grid);
		}
	}
	console.info("TaskUtil:CORE\t"+LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","handleCLMPermissions"));
}

function handleLMActions(actionSelector, grid, scope, actionName, actionContext) {
	jQuery(actionSelector).unbind("click")
			.click(
					function() {
						if (jQuery(this).closest(".dropdown-menu-lm").attr(
								"origin") == "global-lm-menu") {
							var taskIds = getSelectedTaskIdsLM(grid);
							scope.gadgetService.listManagementUtilService.invokeLMTaskAction(scope, taskIds, actionName,
									actionContext, scope.gadgetService.listManagementUtilService.actionSuccessCallbackListManagement);

						} else {
							scope.parentTaskId = jQuery(this).attr('taskId');
							scope.gadgetService.listManagementUtilService.invokeLMTaskAction(scope, scope.parentTaskId,
									actionName, actionContext,
									scope.gadgetService.listManagementUtilService.actionSuccessCallbackListManagement);
						}
					});
}

function handleCaseActions(actionSelector, scope) {
	console.info("TaskUtil:CORE\t"+LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","handleCaseActions"+",\tParams: actionSelector="+actionSelector));
	var caseId = jQuery(actionSelector).attr('caseid')
	var actionTitle = jQuery(actionSelector).attr('actionTitle'); 
	var action = scope.caseService.caseActionObjects[actionTitle];
	jQuery(actionSelector).unbind("click")
			.click(
					function() {
						console.debug("TaskUtil:CORE\t"+LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", "CLICK(in "+actionSelector+")"));
						if(action.title.toLowerCase() == "assign to user" || action.title.toLowerCase() == "assign to team"){
							scope.caseService.invokeCaseAction(scope,action, caseId, scope.selectedCaseTypeId);
						}else{
							var dialogMsg="";
								if(action.title.toLowerCase() == "delete")
									{
									dialogMsg = MessageConstants.DELETE_CASE_CONFIRMATION;
									}
								else
									{
									dialogMsg = MessageConstants.CASE_ACTION_EXECUTE + action.title + "?";
									}
															
							if(scope.sharedService){
									scope.gadgetService.partialsLoaderService.launchConfirmDialog(dialogMsg, function(){
									scope.caseService.invokeCaseAction(scope,action, caseId, scope.selectedCaseTypeId);
									});	
							} else {
									scope.gadgetService.partialsLoaderService.launchConfirmDialog(dialogMsg, function(){
									scope.caseService.invokeCaseAction(scope,action, caseId, scope.selectedCaseTypeId);
									});	
							}
						}
						
					});
	console.info("TaskUtil:CORE\t"+LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","handleCaseActions"));
}

function handleCaseGlobalActions(actionSelector, grid, scope, actionName, actionContext){
	console.info("TaskUtil:CORE\t"+LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","handleCaseGlobalActions"+",\tParams: actionName="+actionName+", actionContext="+actionContext));
	jQuery(actionSelector).unbind("click").click(
			function() {
				console.debug("TaskUtil:CORE\t"+LOGGER_CONSTANTS.EVENT_RECEIVED.replace("{0}", "CLICK(in "+actionSelector+")"));
				if (jQuery(this).closest(".dropdown-menu-tlm").attr(
						"origin") == "global-clm-menu") {
					
					var caseIds = getSelectedTaskIdsLM(grid);
					var caseTypeId  = jQuery(this).attr("casetypeid");
					if(caseIds.length <1){
						if(scope.sharedService){
							scope.gadgetService.partialsLoaderService.launchAlertBox(MessageConstants.CASE_GRID_SELECTION_EMPTY);
						} else {
							scope.gadgetService.partialsLoaderService.launchAlertBox(MessageConstants.CASE_GRID_SELECTION_EMPTY);
						}
						return;
					}
					if(actionName == CASE_ACTION_CONSTANTS.BULK_ACTION_CLAIM){
						var payload = {};
						payload.caseTypeId = caseTypeId;
						payload.caseIds = caseIds;
						payload.actionType = CASE_ACTION_CONSTANTS.BULK_ACTION_CLAIM;
						scope.eventBus.fireEvent(EventConstants.LAUNCH_CASE_BULK_ACTION_CLAIM,payload);
						//for ILM gadget
						var uid = jQuery(this).closest('.lm-container').attr('uuid');
						scope.eventBus.fireEvent(EventConstants.LAUNCH_CASE_BULK_ACTION_CLAIM+"_"+uid,payload);
						
					}else if(actionName == CASE_ACTION_CONSTANTS.BULK_ACTION_ASSIGNED_TO){
						var payload = {};
						payload.caseTypeId = caseTypeId;
						payload.caseIds = caseIds;
						payload.actionType = CASE_ACTION_CONSTANTS.BULK_ACTION_ASSIGNED_TO;
						scope.eventBus.fireEvent(EventConstants.LAUNCH_CASE_BULK_ACTION_ASSIGNED_TO,payload);
						//for ILM gadget
						var uid = jQuery(this).closest('.lm-container').attr('uuid');
						scope.eventBus.fireEvent(EventConstants.LAUNCH_CASE_BULK_ACTION_ASSIGNED_TO+"_"+uid,payload);
					}
				} 
			});
	console.info("TaskUtil:CORE\t"+LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","handleCaseGlobalActions"));
}

function getSelectedTaskIdsLM(grid) {
	var selections = grid.getSelectedRows();
	var taskIds = new Array();
	if (selections != null) {
		for ( var key in selections) {
			if (selections.hasOwnProperty(key)) {
				taskIds.push(grid.getData().getItem(selections[key]).id);
			}
		}
		return taskIds;
	}
}




var setTaskDataForTreeGrid=function(row,taskInfo,currentUser,source, scope){
	row.id = taskInfo.id;
	row.name=taskInfo.name;
	row.currentUser = currentUser;
	row.source = source;
	row.status=taskInfo.status;
	row.collaborationProcessID=taskInfo.collaborationProcessID;
	row.collaborationStepID=taskInfo.collaborationStepID;
	row.createdBy=taskInfo.createdBy;
	row.createdByDisplay=taskInfo.createdByDisplay;
	if(taskInfo.inboxName){
		row.inboxName=taskInfo.inboxName;
	}
	
	if(typeof taskInfo.assignedToList != "undefined"){
		row.assignedToList="";
		
		if( Object.prototype.toString.call( taskInfo.assignedToList ) === '[object Array]' ) {
			taskInfo.assignedToList.each(function(val){
				row.assignedToList+=val+", ";
			});
			row.assignedToList = row.assignedToList.substring(0, row.assignedToList.length - 2);
		}else{
			row.assignedToList=taskInfo.assignedToList;
		}
	}
	if(typeof taskInfo.assignedToDisplayList != "undefined"){
		row.assignedToDisplayList=taskInfo.assignedToDisplayList;
	}
	if(typeof taskInfo.acceptedByList != "undefined"){
		row.acceptedByList=taskInfo.acceptedByList;
	}
	if(typeof taskInfo.acceptedByDisplayList != "undefined"){
		row.acceptedByDisplayList=taskInfo.acceptedByDisplayList;
	}
	if(taskInfo.delegatedFromList){
		row.delegatedFromList=taskInfo.delegatedFromList;
	}
	if(taskInfo.delegatedFromDisplayList){
		row.delegatedFromDisplayList=taskInfo.delegatedFromDisplayList;
	}
	if(taskInfo.delegatedToList){
		row.delegatedToList=taskInfo.delegatedToList;
	}
	if(taskInfo.delegatedToDisplayList){
		row.delegatedToDisplayList=taskInfo.delegatedToDisplayList;
	}
	
	//var createdDate = moment(taskInfo.createdDate).format('MM-DD-YYYY, h:mm:ss a');
	row.createdDate=taskInfo.createdDate;
	
	row.customTaskID=taskInfo.customTaskID;
	row.description=taskInfo.description;
	row.lastAcceptedBy=taskInfo.lastAcceptedBy;
	row.lastAcceptedByDisplay=taskInfo.lastAcceptedByDisplay;
	row.lastModifiedBy=taskInfo.lastModifiedBy;
	row.lastModifiedByDisplay=taskInfo.lastModifiedByDisplay;
	row.lastModifiedDate=taskInfo.lastModifiedDate;
	if(taskInfo.m_parentTaskID==0){
		row.m_parentTaskID="-";
	}else{
		row.m_parentTaskID=taskInfo.m_parentTaskID;
	}
	row.pendingUpdates=taskInfo.pendingUpdates;
	row.priority=scope.sharedService.getPriorityLocalizedString(taskInfo.priority);
	row.childTaskCount=parseInt(taskInfo.childTaskCount);
	row.processIteration=taskInfo.processIteration;
	row.stepIteration=taskInfo.stepIteration;
	row.taskDefinitionURI=taskInfo.taskDefinitionURI;
	row.taskTypeId=taskInfo.taskTypeId;
	row.versionNumber=taskInfo.versionNumber;
	row.taskScheduleDate=taskInfo.taskScheduleDate;
	if(taskInfo.isMandatory=="1"){
		row.isMandatory = scope.sharedService.i18n.SBPCORI1021;
	}
	else{
		row.isMandatory = scope.sharedService.i18n.SBPCORI1022;
	}
	if(taskInfo.collaborationProcessID){
		row.hasCollaborationTask = true;
	}
	if(taskInfo.expireDate){
		row.expireDate = taskInfo.expireDate;
	}
	if( typeof taskInfo.taskType !="undefined"){
		row.taskTypeName=taskInfo.taskType.taskTypeName;
		row.taskAppName= taskInfo.taskType.taskAppName;
	}
	//Business Data
	if (taskInfo.taskData) {
		var taskDataArray = taskInfo.taskData.entry;
		if (taskDataArray) {
			if (taskDataArray.length) {
				taskDataArray
						.each(function(taskBusinessDataElement) {
							if(taskBusinessDataElement.value){
								if(taskBusinessDataElement.value['@type']=='xs:unsignedShort' && taskBusinessDataElement.value.$){
									//Fix for SBP-2044
									row[taskBusinessDataElement.key.$] = String.fromCharCode(taskBusinessDataElement.value.$);
								} else {
									row[taskBusinessDataElement.key.$] = taskBusinessDataElement.value.$;
								}
							}else{
								row[taskBusinessDataElement.key.$] = '';
							}
						});
			} else {
				if(taskDataArray.value){
					if(taskDataArray.value['@type'] == 'xs:unsignedShort' && taskDataArray.value.$){
						//Fix for SBP-2044
						row[taskDataArray.key.$] = String.fromCharCode(taskDataArray.value.$);
					} else {
						row[taskDataArray.key.$] = taskDataArray.value.$;	
					}
				}else{
					row[taskDataArray.key.$] = '';
				}
			}
		}
	}

	//Add defaultTaskColumn based on the taskTypeDefaultId user preference
	if(scope){
		if(scope.sharedService.getUserPreferenceByName("taskTypeDefaultId") == TASK_ID_DISPLAY_CONSTANT.TASK_ID){
			row["taskTypeDefaultValue"] = taskInfo.id;
		}else if(scope.sharedService.getUserPreferenceByName("taskTypeDefaultId") == TASK_ID_DISPLAY_CONSTANT.TASK_NAME){
			if(!taskInfo.name || taskInfo.name=="")
				row["taskTypeDefaultValue"] = taskInfo.id;
			else
				row["taskTypeDefaultValue"] = taskInfo.name;
		}else if(scope.sharedService.getUserPreferenceByName("taskTypeDefaultId") == TASK_ID_DISPLAY_CONSTANT.CUSTOM_ID){
			if(!taskInfo.customTaskID || taskInfo.customTaskID=="")
				row["taskTypeDefaultValue"] = taskInfo.id;
			else	
				row["taskTypeDefaultValue"] = taskInfo.customTaskID;
		}
	}
	
	//Add defaultTaskColumn based on the taskTypeDefaultId user preference
	
	return row;
	
};

/**
 * Tree-grid for case list management
 * @param row - case row
 * @param caseInfo
 * @param currentUser
 * @param source
 */
var setCaseDataForTreeGrid=function(row,caseInfo,currentUser,source){
	console.info("TaskUtil:CORE\t"+LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setCaseDataForTreeGrid"+", currentUser="+currentUser+", source="+source));
	for(var i in caseInfo.additionalProperties){
		if(caseInfo.additionalProperties.hasOwnProperty(i)){
			if(Object.prototype.toString.call( caseInfo.additionalProperties[i] ) != '[object Object]')
				row[i] = caseInfo.additionalProperties[i];
			else
				row[i] = caseInfo.additionalProperties[i].displayValue;
		}
	}
	row.id = caseInfo.id;
	row.name = caseInfo.name;
	row.subject = caseInfo.subject;
	row.caseTypeID = caseInfo.caseTypeID;
	row.description = caseInfo.description;
	console.info("TaskUtil:CORE\t"+LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setCaseDataForTreeGrid"));
	return row;
};

/**
 * Gets CLM action menu content
 * @param permission
 * @param scope
 * @param caseId
 * @returns {String}
 */
function getCLMActionsMenuContent(permission, scope, caseId){
	console.info("TaskUtil:CORE\t"+LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCLMActionsMenuContent"));
	var menuContent = "";	
	
	menuContent+='<div id="LMactionsMenu" class="dropdown LMactionsMenu tlm-source" source="'+scope.source+'" style="position:absolute; z-index:1000;">';
	menuContent+='<a class="dropdown-toggle" data-toggle="dropdown" href="#"></a>' ;
	menuContent += '<ul class="dropdown-menu dropdown-menu-tlm tlm-actions" role="menu" origin="row-tlm-menu" aria-labelledby="dropdownMenu_actions">';
	menuContent += '<li role="presentation" class="dropdown-header">'+LabelConstants.ACTIONS+'</li>';
	menuContent += '<li role="presentation" class="divider"></li>';

	for(var i in permission){
		if(permission.hasOwnProperty(i)){
			menuContent = menuContent + '<li role="presentation"><a role="menuitem" tabindex="-1"  class="'+scope.caseService.caseActionObjects[i].actionId+' cp" actionTitle="'+scope.caseService.caseActionObjects[i].title+'" caseId="'+caseId+'">'+scope.caseService.caseActionObjects[i].title+'</a></li>';
		}
	}
	menuContent += '</ul>';
	menuContent += '</div>    ';
	console.info("LMUtil:COMMON\t"+LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getCLMActionsMenuContent"));
	return menuContent;	
}

/**
 * Formats the columns
 * @param col
 * @param row
 * @param cell
 * @param value
 * @param columnDef
 * @param dataContext
 * @param source
 * @returns
 */
function getCLMTypeColumnFormatter(col,row, cell, value, columnDef, dataContext,source){
	console.info("LMUtil:CORE\t"+LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCLMTypeColumnFormatter"+",\tParams: col="+col+", row="+row+", value="+value+", source="+source));
	var rootService = new RootService();
	if (dataContext.id!= null&& typeof value !='undefined') {
		  col += '<a style=\"padding-left:10px\" class="caseinstanceid cp" caseInstanceId="'+dataContext.id+'">'+value+"</a>";
	}
	console.info("LMUtil:CORE\t"+"return "+col);
	return col;
}