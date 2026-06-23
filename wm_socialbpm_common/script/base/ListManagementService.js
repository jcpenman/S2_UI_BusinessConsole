// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var ListManagementService = Classes.extend({
	
	plmColumnsList : ['STATUS',
	                  'CUSTOM ID PROCESS',
		              'MODEL TYPE',
				      'MODEL VERSION',
				      'PROCESS NAME',
				      'INSTANCE ID',
				      'INSTANCE ITERATION',
				      'DURATION',
				      'DEPLOY VERSION'
				      ],
				      
	plmColumnListMap : {
		"STATUS": {
			"fieldName":"status",
			"width":"120",
			"columnName":"Status"
		},"CUSTOM ID PROCESS": {
			"fieldName":"customId",
			"width":"120",
			"columnName":"Custom ID"
		},"MODEL TYPE": {
			"fieldName":"modelType",
			"width":"120",
			"columnName":"Model Type"
		},"MODEL VERSION": {
			"fieldName":"modelVersion",
			"width":"120",
			"columnName":"Model Version"
		},"PROCESS NAME": {
			"fieldName":"processName",
			"width":"120",
			"columnName":"Process Name"
		},"INSTANCE ID": {
			"fieldName":"instanceId",
			"width":"120",
			"columnName":"Instance ID"
		},"DURATION": {
			"fieldName":"duration",
			"width":"120",
			"columnName":"Duration"
		},"DEPLOY VERSION": {
			"fieldName":"deployVersion",
			"width":"120",
			"columnName":"Deploy Version"
		},"INSTANCE ITERATION": {
			"fieldName":"instanceIteration",
			"width":"120",
			"columnName":"Instance Iteration"
		},
	},			      

	tlmSearchQuery :new Object(),
	
	tlmGrid : new Object(),
	
	tlmColumnsList:['LAST ACCEPTED BY',
	                'ASSIGNED TO',
	                'COLLABORATION TASK',
	                'CREATED BY',
	                'CREATED DATE',
	                'CUSTOM ID',
	                'DESCRIPTION',
	                'EXPIRATION DATE', 
	                'MODIFIED BY',
	                'LAST MODIFIED DATE',
	                'PARENT TASK ID',
	                'PRIORITY',
	                'TASK NAME',
	                'STATUS',
	                'TASK ID',
	                'TASK TYPE',
	                'TASK TYPE NAME',
	                'VERSION',
	                'DELEGATION TO',
	                'DELEGATION FROM',
	                'IS MANDATORY',
	                'TASK SCHEDULE DATE'
	        ],
	                
          tlmColumnListMap:{
        	"LAST ACCEPTED BY":{
        			"fieldName":"lastAcceptedBy",
        			"width":"130",
        			"columnName":"Last Accepted By"
             },"ASSIGNED TO":{
	     			"fieldName":"assignedToList",
	    			"width":"120",
	    			"columnName":"Assigned To"
             },
             "TASK NAME":{
     				"fieldName":"name",
     				"width":"140",
        			"columnName":"Task Name"
             },"CASE NAME":{
  				"fieldName":"name",
 				"width":"140",
    			"columnName":"Case Name"
             },"STATUS":{
     				"fieldName":"status",
     				"width":"120",
        			"columnName":"Status"
             },"COLLABORATION PROCESS ID":{
     				"fieldName":"collaborationProcessID",
     				"width":"100",
        			"columnName":"Collaboration Process"
             },"COLLABORATION STEP ID":{
  					"fieldName":"collaborationStepID",
  					"width":"180",
        			"columnName":"Collaboration Step ID"
             },"CREATED BY":{
  					"fieldName":"createdBy",
  					"width":"100",
        			"columnName":"Created By"
             },"CREATED DATE":{
  					"fieldName":"createdDate",
  					"width":"140",
        			"columnName":"Created Date"
             },"CUSTOM ID":{
  					"fieldName":"customTaskID",
  					"width":"180",
        			"columnName":"Custom ID"
             },"DESCRIPTION":{
  					"fieldName":"description",
  					"width":"150",
        			"columnName":"Description"
             },"MODIFIED BY":{
  					"fieldName":"lastModifiedBy",
  					"width":"140",
        			"columnName":"Modified By"
             },"LAST MODIFIED DATE":{
  					"fieldName":"lastModifiedDate",
  					"width":"140",
        			"columnName":"Modified Date"
             },"PARENT TASK ID":{
  					"fieldName":"m_parentTaskID",
  					"width":"140",
        			"columnName":"Parent Task"
             },"PENDING UPDATES":{
  					"fieldName":"pendingUpdates",
  					"width":"130",
        			"columnName":"Pending Updates"
             },"PRIORITY":{
  					"fieldName":"priority",
  					"width":"70",
  					"columnName":"Priority"
             },"PROCESS ITERATION":{
  					"fieldName":"processIteration",
  					"width":"150",
        			"columnName":"Process Iteration"
             },"TASK DEFINITION URI":{
  					"fieldName":"taskDefinitionURI",
  					"width":"180",
        			"columnName":"Task Definition URI"
             },"TASK TYPE":{
  					"fieldName":"taskTypeId",
  					"width":"250",
        			"columnName":"Task Type"
             },"TASK TYPE NAME":{
  					"fieldName":"taskTypeName",
  					"width":"250",
        			"columnName":"Task Type Name"
             },"VERSION":{
  					"fieldName":"versionNumber",
  					"width":"70",
        			"columnName":"Version"
             },"MODEL TYPE":{
  					"fieldName":"modelType",
  					"width":"100",
        			"columnName":"Model Type"
             },"MODEL VERSION":{
  					"fieldName":"modelVersion",
  					"width":"100",
        			"columnName":"Model Version"
             },"PROCESS NAME":{
  					"fieldName":"processName",
  					"width":"100",
        			"columnName":"Process Name"
             },"CUSTOM ID PROCESS":{
            	 "fieldName":"customId",
					"width":"180",
     			"columnName":"Custom ID"
             },"PROCESS DETAIL":{
            	 "fieldName":"processdetail",
					"width":"50",
				"columnName":"Process Detail"
             },"DELEGATION FROM":{
            	 "fieldName":"delegatedFromList",
					"width":"120",
				"columnName":"Delegated From"
             },"DELEGATION TO":{
            	 "fieldName":"delegatedToList",
					"width":"120",
				"columnName":"Delegated To"
             },"Process TLM":{
            	"fieldName":"processTLM",
				"width":"20",
				"columnName":""
             },"COLLABORATION TASK":{
            	"fieldName":"hasCollaborationTask",
				"width":"50",
				"columnName":"Collaboration"
             },"EXPIRATION DATE":{
            	"fieldName":"expireDate",
				"width":"140",
				"columnName":"Expiration Date"
             },"IS MANDATORY":{
             	"fieldName":"isMandatory",
 				"width":"140",
 				"columnName":"Mandatory"
             },"TASK ID":{
            	 "fieldName":"id",
            	 "width":"130",
            	 "columnName":"Task ID"
              },"TASK SCHEDULE DATE":{
            	  "fieldName":"taskScheduleDate",
            	  "width":"140",
            	  "columnName":"Task Schedule Date"
              }
        },      
        tlmPaginationSources:['TLM_TASKTYPE',
    	                'TLM_PROCESSTYPE',
    	                'TLM_INBOX',
    	                'TLM_TASKTYPE_EXPANDED',
    	                'KL_TASKTYPE',
    	                'KL_PROCESS_INSTANCE',
    	                'TLM_PROCESS_INSTANCES',
    	                'TLM_PROCESS_INSTANCES_TASK_LIST',
    	                'TLM_TASK_DETAILS_CHILD_TASKS',
    	                'CLM_CASETYPE',
    	                'KL_CASETYPE',
    	                'CLM_INBOX',
    	                'inbox',
    	                'CLM_CUSTOM_SEARCH'
    	        ],       
    	        
    	        
    plmQLTaskPageProperty : new Object(),
   	tlmDefaultViewColumns: new Array(),
   	businessDataColumns :new Object(),
   	indexedFields : new Object(),
   	tlmPaginationCache:new Object(),
   	taskGridRows: [],
   	expandedTaskTypes : new Array(),
   	cachedTLMGridRows:new Object(),//each table per source
   	cachedChildTaskForGroupTask:new Array(),
   	candybarTableStates : new Object(),
   	childTaskCount : new Object(),
	cachedPLMGridRows:new Object(),//each table per source
	
	defaultQuery : new Object(),
	
	tlmGrid : new Object(),
	
	setTLMGrid : function(taskTypeId,source,grid){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMGrid"+", \tParams: source="+source+", taskTypeId="+taskTypeId));
		if(this.tlmGrid==null){
			this.tlmGrid=new Object();
		}
		this.tlmGrid[taskTypeId+"-"+source]= grid;
	},
	
	getTLMGrid : function(taskTypeId,source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMGrid"+", \tParams: source="+source+", taskTypeId="+taskTypeId));
		for(var i in this.tlmGrid){
				if(this.tlmGrid.hasOwnProperty(i) && i==taskTypeId+"-"+source){
					return this.tlmGrid[i];
				}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMGrid"));
	},
   	
	selectedSavedSearchInGadget : new Object(),
	
	setSelectedSavedSearchInGadget : function(uuid,savedSearchDbID){
		this.selectedSavedSearchInGadget[uuid] =  savedSearchDbID;
	},
   	
	getSelectedSavedSearchInGadget : function (uuid){
		return this.selectedSavedSearchInGadget[uuid];
	},
   	
   	setCBOpened : function(source, typeId){
   		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setCBOpened()"));

   		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
   		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "typeId").replace("{1}",JSON.stringify(typeId)));
   		
   		if(this.candybarTableStates[source] == undefined)
   			this.candybarTableStates[source] = new Array();
   		var index = this.candybarTableStates[source].indexOf(typeId);
   		if(index < 0)
   			this.candybarTableStates[source].push(typeId);
   		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setCBOpened()"));
   	},
   	
   	setCBClosed : function(source, typeId){
   		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setCBClosed()"));
   		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
   		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "typeId").replace("{1}",JSON.stringify(typeId)));
   		
   		if(this.candybarTableStates[source] == undefined)
   			return;
   		var index = this.candybarTableStates[source].indexOf(typeId);
   		if(index > -1)
   			this.candybarTableStates[source].splice(index, 1);
   		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setCBClosed()"));
   	},
	
	updateTLMSearchQuery:function(taskTypeId,source,searchQuery){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateTLMSearchQuery()"));

		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "searchQuery").replace("{1}",JSON.stringify(searchQuery)));
		
		if(this.tlmSearchQuery==null){
			this.tlmSearchQuery=new Object();
		}
		this.tlmSearchQuery[taskTypeId+"-"+source]= searchQuery;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateTLMSearchQuery()"));
	},
	clearTLMSearchQuery:function(taskTypeId,source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","clearTLMSearchQuery()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSearchQuery (Before delete)").replace("{1}",JSON.stringify(this.tlmSearchQuery)));
		 delete this.tlmSearchQuery[taskTypeId+"-"+source];
		 this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmSearchQuery (After delete").replace("{1}",JSON.stringify(this.tlmSearchQuery)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","clearTLMSearchQuery()"));
	},
 
	setTLMGrid : function(taskTypeId,source,grid){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMGrid"+", \tParams: source="+source+", taskTypeId="+taskTypeId));
		if(this.tlmGrid==null){
			this.tlmGrid=new Object();
		}
		this.tlmGrid[taskTypeId+"-"+source]= grid;
	},
	
	getTLMGrid : function(taskTypeId,source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMGrid"+", \tParams: source="+source+", taskTypeId="+taskTypeId));
		for(var i in this.tlmGrid){
				if(this.tlmGrid.hasOwnProperty(i) && i==taskTypeId+"-"+source){
					return this.tlmGrid[i];
				}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTLMGrid"));
	},
	
	getTLMSearchQuery:function(taskTypeId,source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMSearchQuery()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		
		for(var i in this.tlmSearchQuery){
			if(this.tlmSearchQuery.hasOwnProperty(i)){
				if(this.tlmSearchQuery.hasOwnProperty(i) && i==taskTypeId+"-"+source){
					this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTLMSearchQuery()").replace("{1}",JSON.stringify(this.tlmSearchQuery[i])));
					return this.tlmSearchQuery[i];
				}
			}
		}	
	},
	
	
	addExpandedTaskTypes :function (taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","addExpandedTaskTypes()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		var index = this.expandedTaskTypes.indexOf(taskTypeId);
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "expandedTaskTypes (Before Add").replace("{1}",JSON.stringify(this.expandedTaskTypes)));
		
		if (index <0) {
			this.expandedTaskTypes.push(taskTypeId);
			this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "expandedTaskTypes (After Add").replace("{1}",JSON.stringify(this.expandedTaskTypes)));
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","addExpandedTaskTypes()"));
	},
	removeExpandedTaskTypes :function (taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","removeExpandedTaskTypes()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","removeExpandedTaskTypes()"));
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "expandedTaskTypes (Before Remove").replace("{1}",JSON.stringify(this.expandedTaskTypes)));
		var index = this.expandedTaskTypes.indexOf(taskTypeId);
		if (index > -1) {
			this.expandedTaskTypes.splice(index, 1);
			this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "expandedTaskTypes (After Remove").replace("{1}",JSON.stringify(this.expandedTaskTypes)));
		}
	},
	
	updateOriginalTaskGridRows:function(taskGridRows){		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateOriginalTaskGridRows()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskGridRows").replace("{1}",JSON.stringify(taskGridRows)));
		this.taskGridRows = taskGridRows;		
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateOriginalTaskGridRows()"));
	},
	
	getOriginalTaskGridRows:function(){		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getOriginalTaskGridRows()"));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getOriginalTaskGridRows()").replace("{1}",JSON.stringify(this.taskGridRows)));
		return this.taskGridRows;		
	},
	
	updateDefaultViewColumns:function(columnList){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateDefaultViewColumns()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "columnList").replace("{1}",JSON.stringify(columnList)));
		if(this.tlmDefaultViewColumns==null){
			this.tlmDefaultViewColumns=new Array();
		}
		this.tlmDefaultViewColumns= columnList;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateDefaultViewColumns()"));
	},
	
	
	getDefaultViewColumns:function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getDefaultViewColumns()"));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getDefaultViewColumns()").replace("{1}",JSON.stringify(this.tlmDefaultViewColumns)));
		return this.tlmDefaultViewColumns;
	},
	
	
	
	updateBusinessDataColumns:function(taskTypeId,columnList){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateBusinessDataColumns()"));

		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "columnList").replace("{1}",JSON.stringify(columnList)));
		
		var columnTempArray = new Array();
		var indexFieldsTempArray = new Array();
		if(!columnList || columnList==null){
			this.businessDataColumns[taskTypeId]=null;
			return;
		}
		if(columnList.length){
			columnList.each(function(column){
				columnTempArray.push(column.displayFieldName);
				if(column.indexed=="true"){
					indexFieldsTempArray.push(column);
				}
			});
		}else{
			columnTempArray.push(columnList.displayFieldName);
			if(columnList.indexed=="true"){
				indexFieldsTempArray.push(columnList);
			}
		}
		this.businessDataColumns[taskTypeId]=columnTempArray;
		this.indexedFields[taskTypeId]=indexFieldsTempArray;
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "businessDataColumns").replace("{1}",JSON.stringify(this.businessDataColumns[taskTypeId])));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "indexedFields").replace("{1}",JSON.stringify(this.indexedFields[taskTypeId])));
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateBusinessDataColumns()"));
	},
	getBusinessDataColumns:function(taskTypeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getBusinessDataColumns()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		
		if(typeof this.businessDataColumns[taskTypeId]!="undefined"){
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getBusinessDataColumns()").replace("{1}",JSON.stringify(this.businessDataColumns[taskTypeId])));
			return this.businessDataColumns[taskTypeId];
		}
		else{
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getBusinessDataColumns()").replace("{1}",JSON.stringify(null)));
			return null;
		}
	},
	getAllBusinessDataColumns:function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getAllBusinessDataColumns()"));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getAllBusinessDataColumns()").replace("{1}",JSON.stringify(this.businessDataColumns)));
		return this.businessDataColumns;
	},
	initTLMPagination:function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initTLMPagination()"));
		
		var pageNumber = 1;
		var pageSize = 10;
		for(var i in this.tlmPaginationSources){
			if(this.tlmPaginationSources.hasOwnProperty(i)){
				var paginate = new Object();
				paginate["pageNumber"]=pageNumber;
				paginate["pageSize"]=pageSize;
				this.tlmPaginationCache[this.tlmPaginationSources[i]]=paginate;
			}
		}
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmPaginationCache").replace("{1}",JSON.stringify(this.tlmPaginationCache)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initTLMPagination()"));
	},
	
	initTLMProperties :function(scope,elementId,containerId,containerWidth,containerHeight,source,trigger,isShowExpand,isShowHeader,isPagination,taskTypeId,sourceClass,containerMinHeight){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initTLMProperties()"));
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "elementId").replace("{1}",JSON.stringify(elementId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "containerId").replace("{1}",JSON.stringify(containerId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "containerWidth").replace("{1}",JSON.stringify(containerWidth)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "containerHeight").replace("{1}",JSON.stringify(containerHeight)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "trigger").replace("{1}",JSON.stringify(trigger)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isShowExpand").replace("{1}",JSON.stringify(isShowExpand)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isShowHeader").replace("{1}",JSON.stringify(isShowHeader)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isPagination").replace("{1}",JSON.stringify(isPagination)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "sourceClass").replace("{1}",JSON.stringify(sourceClass)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "containerMinHeight").replace("{1}",JSON.stringify(containerMinHeight)));
		
		
		scope.elementId = elementId;
		scope.containerId=containerId;
		scope.source=source;
		scope.trigger=trigger;
		scope.taskTypeId=taskTypeId;
		scope.showExpand =isShowExpand;
		scope.showHeader= isShowHeader;
		scope.pagination=isPagination;
		scope.sourceClass = sourceClass;
		
		var styles ={};
		styles.containerWidth = containerWidth;
		
		if(containerHeight != null){
			styles.containerHeight = containerHeight;
		}
		if(containerMinHeight && containerMinHeight != null){
			styles.containerMinHeight = containerMinHeight;
		}
		scope.styles = styles;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initTLMProperties()"));
	},
	
	initCLMProperties :function(scope,elementId,containerId,containerWidth,containerHeight,source,trigger,isShowExpand,isShowHeader,isPagination,caseTypeId,sourceClass,containerMinHeight){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initCLMProperties()"));
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "elementId").replace("{1}",JSON.stringify(elementId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "containerId").replace("{1}",JSON.stringify(containerId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "containerWidth").replace("{1}",JSON.stringify(containerWidth)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "containerHeight").replace("{1}",JSON.stringify(containerHeight)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "trigger").replace("{1}",JSON.stringify(trigger)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isShowExpand").replace("{1}",JSON.stringify(isShowExpand)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isShowHeader").replace("{1}",JSON.stringify(isShowHeader)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "isPagination").replace("{1}",JSON.stringify(isPagination)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "caseTypeId").replace("{1}",JSON.stringify(caseTypeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "sourceClass").replace("{1}",JSON.stringify(sourceClass)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "containerMinHeight").replace("{1}",JSON.stringify(containerMinHeight)));
		
		scope.elementId = elementId;
		scope.containerId=containerId;
		scope.source=source;
		scope.trigger=trigger;
		scope.caseTypeId=caseTypeId;
		scope.showExpand =isShowExpand;
		scope.showHeader= isShowHeader;
		scope.pagination=isPagination;
		scope.sourceClass = sourceClass;
		
		var styles ={};
		styles.containerWidth = containerWidth;
		
		if(containerHeight != null){
			styles.containerHeight = containerHeight;
		}
		if(containerMinHeight && containerMinHeight != null){
			styles.containerMinHeight = containerMinHeight;
		}
		scope.styles = styles;
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initCLMProperties()"));
	},
	
	initPLMQLTaskPageProperty: function(QLTaskPageNumber,QLTaskPageSize){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initPLMQLTaskPageProperty()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "QLTaskPageNumber").replace("{1}",JSON.stringify(QLTaskPageNumber)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "QLTaskPageSize").replace("{1}",JSON.stringify(QLTaskPageSize)));
		this.plmQLTaskPageProperty["pageNumber"] = QLTaskPageNumber;
		this.plmQLTaskPageProperty["pageSize"] = QLTaskPageSize;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initPLMQLTaskPageProperty()"));
	},
	
	getPLMQLTaskPageProperty : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getPLMQLTaskPageProperty()"));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getPLMQLTaskPageProperty()").replace("{1}",JSON.stringify(this.plmQLTaskPageProperty)));
		return this.plmQLTaskPageProperty;
	},
	
	initTLMPaginationForSource:function(source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initTLMPaginationForSource()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		
		var paginate = new Object();
		paginate["pageNumber"]=PAGE_CONSTANTS.DEFAULT_PAGE_NUMBER;
		paginate["pageSize"]=PAGE_CONSTANTS.DEFAULT_PAGE_SIZE;
		this.tlmPaginationCache[source]=paginate;
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "tlmPaginationCache").replace("{1}",JSON.stringify(this.tlmPaginationCache[source])));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initTLMPaginationForSource()"));
	},
	
	getTLMPagination : function(source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTLMPagination()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTLMPagination()").replace("{1}",JSON.stringify(this.tlmPaginationCache[source])));
		return this.tlmPaginationCache[source];
	},
	
	/**
	 * Setter for pagination
	 * @param source
	 * @param pageNumber
	 * @param pageSize
	 * @param totalRecords - optional
	 */
	setTLMPaginationCache : function(source, pageNumber, pageSize, totalRecords){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setTLMPagination()"));
		if(this.utilService.isUnDefined(this.tlmPaginationCache[source])){
			this.tlmPaginationCache[source] = new Object();
		}
		this.tlmPaginationCache[source].pageNumber = pageNumber;
		this.tlmPaginationCache[source].pageSize = pageSize;
		if(this.utilService.isDefined(totalRecords)){
			this.tlmPaginationCache[source].totalRecords= totalRecords;
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setTLMPagination()"));
	},
	
	addCachedGridRows:function(source,gridRows,typeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","addCachedGridRows()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "gridRows").replace("{1}",JSON.stringify(gridRows)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "typeId").replace("{1}",JSON.stringify(typeId)));
		
		if(typeId == undefined)
			this.cachedTLMGridRows[source]=gridRows;
		else{
			if(this.cachedTLMGridRows[source] === undefined)
				this.cachedTLMGridRows[source] = new Object();
			this.cachedTLMGridRows[source][typeId]=gridRows;
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","addCachedGridRows()"));
	},
	getCachedGridRows:function(source, typeId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCachedGridRows()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "typeId").replace("{1}",JSON.stringify(typeId)));
		
		if(typeId == undefined){
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getCachedGridRows()").replace("{1}",JSON.stringify(this.cachedTLMGridRows[source])));
			return this.cachedTLMGridRows[source];
		}
		else{
			this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getCachedGridRows()").replace("{1}",JSON.stringify(this.cachedTLMGridRows[source][typeId])));
			return this.cachedTLMGridRows[source][typeId];
		}
	},
	addCachedPLMGridRows:function(gridRows,uuid){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","addCachedPLMGridRows()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "gridRows").replace("{1}",JSON.stringify(gridRows)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",JSON.stringify(uuid)));
		
		if(this.cachedPLMGridRows[uuid] === undefined){
			this.cachedPLMGridRows[uuid]=gridRows;
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","addCachedPLMGridRows()"));
	},
	getCachedPLMGridRows:function(uuid){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCachedPLMGridRows()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "uuid").replace("{1}",JSON.stringify(uuid)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getCachedPLMGridRows()").replace("{1}",JSON.stringify(this.cachedTLMGridRows[uuid])));
		return this.cachedTLMGridRows[uuid];
	},
	
	updateCachedChildTaskForGroupTask : function(childTasks){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateCachedChildTaskForGroupTask()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "childTasks").replace("{1}",JSON.stringify(childTasks)));
		this.cachedChildTaskForGroupTask= childTasks;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateCachedChildTaskForGroupTask()"));
	},
	
	getCachedChildTaskForGroupTask : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCachedChildTaskForGroupTask()"));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getCachedChildTaskForGroupTask()").replace("{1}",JSON.stringify(this.cachedChildTaskForGroupTask)));
		return this.cachedChildTaskForGroupTask;
	},
	
	initDefaultQuery : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initDefaultQuery()"));
		this.defaultQuery["TLM_TASKTYPE"] = new Object();
		this.defaultQuery["MY_INBOX"] = new Object();
		this.defaultQuery["TASK_INBOX"] = new Object();
		
		var  params = {
					 "dataURL" :{
						 "url":"/rest/bc/taskList",
						 "method" : "POST",
						 "serverType":"TASK_ENGINE"
					  },
					 "pathParam":"",
					 "additionalProperties":{
						 "postData": {
							 "pageSize":10,
							 "pageNum":1,
							 "pageCountReq":"true",
							 "includeBusinessData":false,
							 "searchTerms":[
      				                {"termName":"parentTaskID","operator":"is null"},
      				                {"termName":"taskTypeID","operator":"=","termValue":""},
      				                {"termName":"status","operator":"<>","termValue":"Completed"}]
						 	 }
					 },
					 "type":"tlm",
					 "typeId":"",
					 "showLMHeader":true,
					 "pagination" :true
		};
		
		var myInboxParams = {
				"dataURL" :{
					 "url":"/rest/bc/taskList/savedsearches",
					 "method" : "POST",
					 "serverType":"TASK_ENGINE"
				  },
				 "pathParam":"",
				 "additionalProperties":{
					 "postData": {
						 "pageSize":10,
						 "pageNum":1,
						 "pageCountReq":"true",
						 "includeBusinessData":false,
						 "searchInbox":"true"
					 	 }
				 },
				 "type":"inbox",
				 "typeId":"",
				 "showLMHeader":true,
				 "pagination" :true
		};
		
		var taskInboxParams = {
				"dataURL" :{
					 "url":"/rest/bc/taskList/savedsearches",
					 "method" : "POST",
					 "serverType":"TASK_ENGINE"
				  },
				 "pathParam":"",
				 "additionalProperties":{
					 "postData": {
						 "pageSize":10,
						 "pageNum":1,
						 "pageCountReq":"true",
						 "includeBusinessData":true,
						 "searchInbox":"true"
					 	 }
				 },
				 "type":"inbox",
				 "typeId":"",
				 "showLMHeader":true,
				 "pagination" :true
		};
		
		this.defaultQuery["TLM_TASKTYPE"] = params;
		this.defaultQuery["MY_INBOX"] = myInboxParams;
		this.defaultQuery["TASK_INBOX"] = taskInboxParams;
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "defaultQuery").replace("{1}",JSON.stringify(this.defaultQuery)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initDefaultQuery()"));
		
	},
	
	getDefaultQuery : function(source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getDefaultQuery()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getDefaultQuery()").replace("{1}",JSON.stringify(this.defaultQuery[source])));
		return this.defaultQuery[source];
	}
	
});


/**
 * ListManagemet Service Provider 
 * 
 * */
(function (){

	var ListManagementServiceProvider = Classes.extend({

		instance: new ListManagementService(),
		/**
    	 * Initialize and configure List Management Service
    	 * @return ListManagementService
     	*/ 
		$get:['SharedService','$log','UtilService',function(SharedService,$log,UtilService){
			this.instance.$log = $log;
			this.instance.sharedService = SharedService;
			this.instance.utilService = UtilService;
			this.instance.logger = this.instance.$log.getInstance("ListManagementService", this.instance.sharedService.getLogLevel()); 
			return this.instance;
		}]
	});

	angular.module('BC.ListManagementService', []).provider('ListManagementService',
			ListManagementServiceProvider);
}());