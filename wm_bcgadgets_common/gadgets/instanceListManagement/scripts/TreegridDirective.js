// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var WidgetTreeTableDirective = Classes.extend({

	$scope : null,
	$treeElement:null,
	$attrs:null,
	$controller:null,
	
	
	/**
	 * Initialize Directive
	 * 
	 * @param $scope,
	 *            current  scope
	 */
	init : function(scope,element, attrs, controller,LMService,PermissionService,restClient,eventBus,SharedService) {
		
		/**
		 * Pre-Initializer
		 */
		this.$scope = scope;
		this.$treeElement=element;
		this.$attrs=attrs;
		this.$controller=controller;
		this.eventBus = eventBus;
		this.restClient = restClient;
		this.sharedService = SharedService;
		this.$scope.lmService = LMService;
		this.$scope.permissionService = PermissionService;


		 /**
		  * Initializing Variables
		  */
		var dataGridView=new Array();
		var gridObject = "";
		
		this.defineListeners();
		this.defineScope();
		
		
		
		/**
		 * Methods
		 */
	},
	
	
	/**
	 * Initialize listeners needs to be overrided by the subclass. Don't forget
	 * to call _super() to activate
	 */
	defineListeners : function() {
		this.$scope.$on('$destroy', this.destroy.bind(this));
	},

	/**
	 * Use this function to define all scope objects. Give a way to instantaly
	 * view whats available publicly on the scope.
	 */
	defineScope : function() {
		// OVERRIDE
		
		var _this = this;
		
		var loadTree=function(data,source,trigger, selectedColumns){
			//console.log("Load TLM Tree attrs.tasktypeid "+attrs.tasktypeid);
			if (typeof _this.$scope.permissionService.taskTypePermissions!="undefined") {
				if (typeof data != 'undefined'&& data!=null){
					if(trigger==TLMTriggerConstants.FETCH_DATA || 
							trigger==TLMTriggerConstants.TLM_ACTIONS || 
							trigger==TLMTriggerConstants.PAGINATION){
						loadTreeGrid(_this.$scope,_this.$treeElement,data,source);
					}
				}else{
					_this.eventBus.fireEvent(NotificationConstants.ERROR,MessageConstants.NO_DATA_ERROR_MESSAGE);
				}
			}
			
		};
		
		var getTreeGridOptions=function (source){
			var options = {
 					  editable: false,
 					  enableAddRow: false,
 					  enableCellNavigation: true,
 					  asyncEditorLoading: false,
 					  enableExpandCollapse:true,
 					  forceFitColumns:true,
 					  rowHeight:30,
 					  autoHeight: true
 			};
			
			return options;
		};
		
		var treeGridNodeFilter=function(nodes,parentId,id){
			for (i in nodes) {
				var node=nodes[i];
				 if(typeof node!='undefined'){
					 if(node.m_parentTaskID!="-"){
						 node.parent=node.m_parentTaskID;
					 }else{
						 node.parent = null;
					 }
            	 }
				 if(id && !node.id){
					node.id = node[id];
				 }
				 if(node.id){
					 dataGridView[node.id]=node;
				 }
		    }
			return nodes;
		};
		
		var modifyGridStyle = function(){
			
			//Font color of grid cells except clickables should be black. Task Id(element [x,0]) is the only clickable
			jQuery(".slick-cell:not(.l0)").css('color','black');
			
		};
		
		var loadTreeGrid=function(scope,element,data,source){
			
			var businessDataColumns=new Array();
			var selectedColumns = scope.config.params.selectedColumns;
			var businessDataSelectedColumns = scope.config.params.businessSelectedColumns;
			
			if(selectedColumns == 0 && businessDataSelectedColumns == 0){
				var selectedColumns = scope.sharedService.getTLMSelectedColumnsPerTaskType(_this.$scope.config.params.typeId);
				var businessDataSelectedColumns = scope.sharedService.getTLMSelectedBusinessDataColumnsPerTaskType(_this.$scope.config.params.typeId);
			}
			
			element.closest(".lm-container").show();
					
			
			if(data.constructor == String){
				data = JSON.parse(data);
			}
			
			var dataObj = data;
			
			dataObj = treeGridNodeFilter(dataObj);
			dataObj = scope.sharedService.treeGridNameFilter(dataObj);
			var options = getTreeGridOptions(source);
				
			var dataView = getDataView(dataObj, source); 
			
			var permission = _this.$scope.permissionService.getTaskTypePermissions(_this.$scope.config.params.typeId);
			if(typeof permission =="undefined"){
				permission=null;
			}
			
			
			if(scope.utilService.getType(businessDataSelectedColumns) == scope.utilService.DATATYPE_CONSTANTS.ARRAY){
			   	businessDataColumns = businessDataSelectedColumns;
			}
			var grid = new Slick.Grid(element, dataView, getLMColumns(permission,selectedColumns,businessDataColumns,source, undefined, _this.$scope), options);  
			grid.registerPlugin( new Slick.AutoTooltips({ enableForHeaderCells: true }) );
			grid.setSelectionModel(new Slick.RowSelectionModel());
			grid.onSort.subscribe(gridSorting); //registering the for Grid sorting 
			grid.invalidate();
			var gridObject=grid;
			grid.autosizeColumns();
			var taskTypeId = _this.$scope.config.params.typeId;
			_this.$scope.lmService.setTLMGrid(taskTypeId, source, grid);
			
			_this.$scope.source=source;
			
			
			_this.$scope.gridObject=gridObject;
		   
			var elementWidth = "";
			
			_this.$scope.gridObject.resizeCanvas();
			
			
			
			
			if(_this.$scope.selectedRows && _this.$scope.selectedRows != ""){
				_this.$scope.gridObject.getSelectionModel().setSelectedRows(_this.$scope.selectedRows);				
			}
			
			_this.$scope.eventBus = _this.eventBus;
			_this.$scope.restClient = _this.restClient;
			attachHandlersToLM(grid, dataView,dataGridView,_this.$scope,permission,_this.$treeElement,source,scope.uuid, refreshGrid);
			  
			if((source == CLMSourceConstants.CLM_CASETYPE) || 
					(source == CLMSourceConstants.CLM_CUSTOM_SEARCH) ||
					(source == CLMSourceConstants.KL_CASETYPE)){
   				handleCLMPermissions(permission, scope, element, grid);
   			}else{
   				handleLMPermissions(permission,scope,element,grid);
   			}
						
			var pageNum  = _this.$scope.lmService.tlmPaginationCache[source].pageNumber;
			var pageSize = _this.$scope.lmService.tlmPaginationCache[source].pageSize;
			
			
			if(!(dataObj && dataObj.length > 0) && (pageNum > 1)){///????
				pageNum = pageNum - 1;
			}   	   		
			var totalRecords = _this.$scope.totalRecords;
			
			element.closest(".lm-container").find('.pagination-element').paginate({
					total : totalRecords,
					pageSize : pageSize,
					onSelectPage : pagination,
					currentPageNumber:pageNum,
					paginationSource:source
					
			});
			
			element.closest(".lm-container").find(".lm-configure-columns").click(function(){
				var source=jQuery(this).attr("source");
				_this.$scope.showTLMColumnsMultiSelect(_this.$scope.config.params.typeId, source);
       			jQuery('#lm-column-selections').attr("source",source);
       			_this.$scope.source = TLMSourceConstants.TLM_TASKTYPE;
	   		});
			
			//Interim solution until bootstrap is upgraded
			element.closest(".lm-container").find("#lm-settings").unbind("click").bind("click", function(event){
				 event.stopPropagation();
				 _this.$scope.hideActionMenuIfOpen();
				 jQuery(this).closest(".lm-container").find(".dropdown").find(".dropdown-menu").first().toggle();
			});
			
			jQuery(document).on("click", function(){
				element.closest(".lm-container").find(".dropdown").find(".dropdown-menu").first().hide();
			});
			
			element.closest(".lm-container").find(".dropdown").find(".dropdown-menu-lm").on("click", function(){
				element.closest(".lm-container").find(".dropdown").find(".dropdown-menu-lm").hide();
			});
			//Interim solution until bootstrap is upgraded
			
			modifyGridStyle();
			if(source == TLMSourceConstants.TLM_INBOX){
	        	modifyInboxStyles(".lm-container[uuid="+_this.$scope.uuid+"]",".column-inbox-lhs[taskfilterid="+_this.$scope.uuid+"]");
	        }
		};
		
		// Just refreshes the already created grid with new data
		var refreshGrid = function(taskTypeId, source, data, paginationData,scope){
			var grid = _this.$scope.lmService.getTLMGrid(taskTypeId, source);
			var dataView = getDataView(data, source);
		    
			grid.setData(dataView);
	        grid.invalidate();
	        grid.render();
	        
	        attachHandlersToLM(grid, dataView,dataGridView,scope,scope.permissionService.getTaskTypePermissions(scope.config.params.typeId),_this.$treeElement,source);
	        if(paginationData){	        	
	        	_this.$treeElement.closest(".lm-container").find('.pagination-element').paginate({
	        		total : paginationData.totalRecords,
	        		pageSize : paginationData.pageSize,
	        		onSelectPage : pagination,
	        		currentPageNumber : paginationData.pageNum,
	        		paginationSource : source
	        	})
	        }
	        
	        modifyGridStyle();
	        if(source == TLMSourceConstants.TLM_INBOX){
	        	modifyInboxStyles(".lm-container[uuid="+_this.$scope.uuid+"]",".column-inbox-lhs[taskfilterid="+_this.$scope.uuid+"]");
	        }
		};
		
		/**
		 * Inbox adjustments
		 * @param source
		 * @param destination - should be unique
		 */ 
		var modifyInboxStyles = function(source, destination){
			angular.element(destination).css('height', angular.element(source).height());
		};
		
		var getDataView = function(dataObj, source){
			var dataObj = treeGridNodeFilter(dataObj);
			dataObj = _this.$scope.sharedService.treeGridNameFilter(dataObj);
			
			var dataView = new Slick.Data.DataView({ inlineFilters: true });
			dataView.beginUpdate();
			dataView.setItems(dataObj);
			dataView.getItemMetadata = function (index) {
				  var item = dataView.getItem(index);
				  var cssClass = "";
				  cssClass+='bc-tlm-row-'+source+'-'+item.id;
				  return { cssClasses: cssClass };
			};
			
			dataView.endUpdate();
			
			return dataView;
		}; 
		
		var loadPLMTable = function(data,source,uuid, element, selectedColumns,payload){
				var dataObj=[]
				if(data.constructor == String){
					dataObj = jQuery.parseJSON(data);
				}else{
					dataObj = data;
				}
				var _payload = payload;
			dataObj = treeGridNodeFilter(dataObj,null,"instanceId");
   				var options = {
   					  editable: false,
   					  enableAddRow: false,
   					  enableCellNavigation: true,
   					  asyncEditorLoading: false,
   					  enableExpandCollapse:true,
   					  forceFitColumns:true,
   					  rowHeight:30,
   					  autoHeight: false
   			  };
   			  var dataView = new Slick.Data.DataView({ inlineFilters: true });
   			  dataView.beginUpdate();
   			  dataView.setItems(dataObj);
   			  dataView.endUpdate();
			  
   			  /*var permission = PermissionService.getTaskTypePermissions(scope.selectedTaskTypeId);
   			  if(typeof permission =="undefined"){
				  permission=null;
			  }*/
   			  var permission = null;
   			  var grid = new Slick.Grid(element, dataView, getLMColumns(permission,selectedColumns,"",PLMSourceConstants.PLM_PROCESSTYPE,false, _this.$scope), options);  
   			  grid.registerPlugin( new Slick.AutoTooltips({ enableForHeaderCells: true }) );
   			  grid.setSelectionModel(new Slick.RowSelectionModel());
   			  grid.invalidate();
   			  
   			_this.$scope.gridObject = grid; 
   			 
   			  attachHandlersToLM(grid, dataView,dataGridView,_this.$scope,permission,element,PLMSourceConstants.PLM_PROCESSTYPE,uuid);
			if (typeof _this.$scope.selectedTaskId != 'undefined') {
				element.treegrid('select', _this.$scope.selectedTaskId);
			}
			var sourceElement = element.closest("[uuid]").attr("uuid");
			
			if(_payload && _payload.totalProcessInstancesCount != undefined){
				_this.$scope.pageSizePLM = _payload.pageSizePLM;
				_this.$scope.pageNumPLM = _payload.pageNumPLM;
				_this.$scope.totalProcessInstancesCount = _payload.totalProcessInstancesCount;
			}
			
			element.closest(".lm-container").find('.pagination-element').paginate({
				total : _this.$scope.totalProcessInstancesCount,
				pageSize : _this.$scope.pageSizePLM,
				onSelectPage : paginationPLM,
				currentPageNumber:_this.$scope.pageNumPLM,
				paginationSource:sourceElement
				
			});
			
		
		element.closest(".lm-container").find(".plm-configure-columns").click(function(){
			_this.$scope.showPLMColumnsMultiSelect();
   			var uuid=jQuery(this).attr("uuid");
   			jQuery('#plm-column-selections').attr("uuid",uuid);
   		});
	};
		
	var paginationPLM=function(pageNumber,pageSize,uuid,args){
		if(pageNumber<1) return;
		if(_this.$scope.processService.plmPaginationCache[args.pkey+uuid].pageSize !=pageSize){
			_this.$scope.processService.plmPaginationCache[args.pkey+uuid].pageNumber =1; // make pagenumber 1 if pagesize changes
			_this.$scope.processService.plmPaginationCache[args.pkey+uuid].pageSize =pageSize; // update the page size cache if it changes.
			pageNumber =1;
		}
		var searchQueryJSON = _this.$scope.processService.plmSearchQuery[args.uuid];
		if(!searchQueryJSON)
			_this.$scope.getProcessInstances(args.pkey,args.index,_this.$scope.badgeType,pageNumber,pageSize,args.uuid);
		else{
			//Execute custom search
			var searchQuery = JSON.parse(searchQueryJSON);
			searchQuery["pageNumber"] = pageNumber;
			searchQuery["pageSize"] = pageSize;
			_this.$scope.executePaginatedPLMSearch(uuid, searchQuery);
		}
	};
	
		var pagination=function(pageNumber,pageSize,paginationSource){
			if(_this.$scope.lmService.tlmPaginationCache[paginationSource].pageSize!=pageSize){
				_this.$scope.lmService.tlmPaginationCache[paginationSource].pageNumber =1;//make pagenumber 1 if pagesize changes
				pageNumber=1;
			}
			
			if(paginationSource==TLMSourceConstants.TLM_INBOX){
				var payload = {"pageNumber" :pageNumber, "pageSize" :pageSize, "refreshGrid":refreshGrid };
				
				_this.$scope.config.params.additionalProperties.postData.pageNum = pageNumber;
				_this.$scope.config.params.additionalProperties.postData.pageSize = pageSize;
				_this.$scope.eventBus.fireEvent(EventConstants.UPDATE_INBOX_TASK_LIST + '-' + _this.$scope.config.params.uuid,payload);
			}else{
			
				if(typeof _this.$scope.lmService!="undefined" && typeof _this.$scope.lmService.getTLMSearchQuery(_this.$scope.config.params.typeId,paginationSource) != "undefined"){
					var searchQuery = _this.$scope.lmService.getTLMSearchQuery(_this.$scope.config.params.typeId,paginationSource);
					var query = jQuery.parseJSON(searchQuery);
					query.pageNum=pageNumber;
					query.pageSize=pageSize;
					var searchQueryJson = JSON.stringify(query);
					_this.$scope.config.params.additionalProperties.postData.pageNum = pageNumber;
					_this.$scope.config.params.additionalProperties.postData.pageSize = pageSize;					
					_this.$scope.executeTLMPaginationSearch(_this.$scope.selectedTaskTypeId,paginationSource,searchQueryJson, true, refreshGrid);	
				}else{	
					if(paginationSource == TLMSourceConstants.TLM_TASKTYPE){
						var filterValue = _this.$treeElement.closest(".lm-container").find(".search-text-lm").val().trim();
						if(filterValue == MessageConstants.SAVED_SEARCH_PLACEHOLDER){ // saved search applied
							_this.$scope.loadKeyLinksModalData(_this.$scope.selectedTaskTypeId,_this.$scope.lmService.tlmPaginationCache[paginationSource].keyLinkSavedSearchId,paginationSource,pageNumber, pageSize);
						}else if(filterValue == PlaceholderConstants.CUSTOM_SEARCH_PLACEHOLDER){ // custom search applied
							_this.$scope.executeTLMSearch(_this.$scope.selectedTaskTypeId,isCustomSearch,source,pageNum,pageSize);
						}//else if(filterValue && filterValue.length >0){ // Basic search applied  (Commented to resolve iTrack SBP-1804)
							
						//}
						else{ // No basic/custom/saved search applied
							_this.$scope.config.params.additionalProperties.postData.pageNum = pageNumber;
							_this.$scope.config.params.additionalProperties.postData.pageSize = pageSize;
							_this.$scope.getTableData(_this.$scope.config.params, null, refreshGrid);
						}
											
					}else{
						_this.$scope.config.params.additionalProperties.postData.pageNum = pageNumber;
						_this.$scope.config.params.additionalProperties.postData.pageSize = pageSize;
						_this.$scope.getTableData(_this.$scope.config.params, paginationSource);				
					}
				}
			}
		};
		
		var gridSorting = function (e, args) {
	        var field = args.sortCol.id;
	        var sortAsc = args.sortAsc;
	        var pageSize = _this.$scope.lmService.tlmPaginationCache[_this.$scope.source].pageSize;

	        	var pageNum = 1;
	        	_this.$scope.lmService.tlmPaginationCache[_this.$scope.source].pageNumber = 1;
	        	_this.$scope.config.params.additionalProperties.postData.pageNum = 1;
	        	var taskTypeId = _this.$scope.selectedTaskTypeId;
	        	
				var includeBusinessData = false;
				var businessDataFields = _this.$scope.sharedService.getTLMBusinessDataFieldsPerTaskType(taskTypeId);
				if(businessDataFields && businessDataFields.length>0){
					includeBusinessData=true;
				}
				
				if(_this.$scope.source == TLMSourceConstants.TLM_INBOX){
					var params = {
						"field" : field,
						"sortAsc" : sortAsc
					}
					_this.$scope.sharedService.setInboxSortingCache(_this.$scope.inboxId, field, sortAsc);
					var payload = {"pageNumber" :1, "pageSize" :pageSize, "refreshGrid":refreshGrid, "params": params };
					//_this.$scope.getTaskListForInbox(_this.$scope.dbId, pageNum, pageSize, false, refreshGrid, params);
					_this.$scope.eventBus.fireEvent(EventConstants.UPDATE_INBOX_TASK_LIST + '-' + _this.$scope.config.params.uuid,payload);
				}else{
						if(typeof _this.$scope.lmService!="undefined" && typeof _this.$scope.lmService.getTLMSearchQuery(_this.$scope.selectedTaskTypeId,_this.$scope.source) != "undefined")
				        	{		        	
								var searchQuery = _this.$scope.lmService.getTLMSearchQuery(_this.$scope.selectedTaskTypeId,_this.$scope.source);
								var jsonData = jQuery.parseJSON(searchQuery);
								jsonData.pageNum=pageNum;
								jsonData.pageSize=pageSize;
								jsonData.sortField=field;
								jsonData.sortAscending=sortAsc;
								var searchQueryJson = JSON.stringify(jsonData);
		
				        	}
				        else {			        	
					        	var jsonData = {
					        			"pageSize": pageSize,
					        			"pageNum": pageNum,
					        			"pageCountReq":"true",
					        			"includeBusinessData":includeBusinessData,
					        			"sortField":field,
					        			"sortAscending":sortAsc,
					        			"searchTerms":[
					        			               {"termName": "parentTaskID","operator":"is null"},
					        			               {"termName": "taskTypeID","operator":"=","termValue":taskTypeId},
					        			               {"termName": "status","operator":"<>","termValue":"Completed"}
					        			               ]
					        	};
					        	var searchQueryJson = JSON.stringify(jsonData);
				        	}
						_this.$scope.executeTLMPaginationSearch(_this.$scope.selectedTaskTypeId, _this.$scope.source, searchQueryJson, true, refreshGrid);
				}
	      };
		
		this.$scope.$watch(function () {
			  return [_this.$attrs.type];
		}, function(){
			if(_this.$attrs.type == "tlm" || _this.$attrs.type == "inbox"){
				var source = _this.$attrs.type == "tlm" ? TLMSourceConstants.TLM_TASKTYPE : TLMSourceConstants.TLM_INBOX;
				var uuid = _this.$treeElement.closest("[uuid]").attr("uuid");
				_this.eventBus.addEventListener(EventConstants.REFRESH_TLM+"_"+uuid,function(eventType,taskGridRows){ 		
					loadTree(taskGridRows,source,TLMTriggerConstants.FETCH_DATA); //The second parameter needs to be changed to handle even inbox...
				});
				if(_this.$attrs.type == "inbox"){
					_this.eventBus.fireEvent(EventConstants.TLM_REGISTERED_FOR_INBOX +"_" +uuid);
				}
			}else if(_this.$attrs.type == "plm"){
				var uuid = _this.$treeElement.closest("[uuid]").attr("uuid");
				_this.eventBus.addEventListener(EventConstants.PLM_LOADED+"_"+uuid,function(eventType,plmGridRows,payload){
					loadPLMTable(plmGridRows,SourceConstants.KL_PROCESSTYPE,uuid,_this.$treeElement, _this.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.PROCESS_LIST_MANAGEMENT_DEFAULT_COLUMNS),payload);
				});
			}else if(_this.$attrs.type == LIST_MANAGEMENT_CONSTANT.CLM_TABLE){
				var uuid = _this.$treeElement.closest("[uuid]").attr("uuid");
				_this.eventBus.addEventListener(EventConstants.CLM_LOADED+"_"+uuid,function(eventType,caseGridRows,source){
					loadTreeGrid(_this.$scope,_this.$treeElement,caseGridRows,source);
				});
			};
		},true);
		
		this.$scope.hideActionMenuIfOpen = function(){
			_this.$treeElement.closest(".lm-container").find(".LMactionsMenu").hide();
		};
		
	},

	/**
	 * Triggered when controller is about to be destroyed, clear all remaining
	 * values.
	 */
	destroy : function(event) {
		
	}
	
});

instanceListManagement_0EC66CE8_FFD7_1033_8C36_1_module
.directive('widgettreetable',['ListManagementService','PermissionService','RestServiceProvider','EventBus','SharedService', function (LMService,PermissionService,RestServiceProvider,EventBus,SharedService) {
	return {
		 restrict: 'E, A, C',
		 link: function ($scope, element, attrs, controller) {
			new WidgetTreeTableDirective($scope,element, attrs, controller,LMService,PermissionService,RestServiceProvider,EventBus,SharedService);
		 },
	};
}]);