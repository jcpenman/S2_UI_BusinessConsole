// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var CaseService = Classes.extend({
	
   
	caseFieldMetaData :new Object(),
	caseFilterMetaData:new Object(),
	caseFormData: new Object(),
	formRows:new Object(),
	tableColumn: new Object(),
	originalTableColumnValues : new Object(),
	caseNewSearchMetadata :new Array(),
	
 	casePermissions : new Object(),
   	caseActionObjects : new Object(),
	processTaskDetailsForCase : new Array(),
   	
   	caseLookupCache : new Object(),
   	caseTaskCompleteCache : new Object(),
   	globalCaseTypeId : "",
   	
  //Default columns for a case type if not configured
   	clmDefaultViewColumns : ['STATUS','CASE_NUMBER','PRIORITY'],

   	clmSelectedColumns : new Object(),
	
	clmNotSelectedColumns : new Object(),
	
	columnConfigForCase: false,
	
	setGlobalCaseType:function(caseTypeId){
		this.globalCaseTypeId = caseTypeId;
	},
	
	getGlobalSelectedColumns:function(){
		return this.getCLMSelectedColumns(this.globalCaseTypeId);
	},
	
	getGlobalNotSelectedColumns:function(){
		return this.getCLMNotSelectedColumns(this.globalCaseTypeId);
	},
	
	getColumnConfigForCase:function(){
   		return this.columnConfigForCase;
   	},
   	
   	setColumnConfigForCase:function(flag){
   		this.columnConfigForCase = flag;
   	},
   	
	getDefaultViewColumns:function(){
		return this.clmDefaultViewColumns;
	},
	
	getCLMSelectedColumns:function(caseTypeId){
		if(caseTypeId){
			if(this.clmSelectedColumns[caseTypeId])
				return this.clmSelectedColumns[caseTypeId];
		} else
			return this.clmSelectedColumns;
		
	},
	
	setCLMSelectedColumns:function(caseTypeId,clmSelectedColumns){
		if(!this.clmSelectedColumns){
			this.clmSelectedColumns = new Object();
		}
		this.clmSelectedColumns[caseTypeId] = clmSelectedColumns;
	},
	
	getCLMNotSelectedColumns:function(caseTypeId){
		if(caseTypeId){
			if(this.clmNonSelectedColumns[caseTypeId])
				return this.clmNonSelectedColumns[caseTypeId];
		} else
			return this.clmNonSelectedColumns;
	},
	
	setCLMNotSelectedColumns:function(caseTypeId,clmNotSelectedColumns){
		if(!this.clmNonSelectedColumns){
			this.clmNonSelectedColumns = new Object();
		}
		this.clmNonSelectedColumns[caseTypeId] = clmNotSelectedColumns;
	},
	
	updateFieldMetaData:function(fieldMetaDataJson){
		this.caseFieldMetaData =new Object();
		this.caseFilterMetaData =new Object();
		for(var i in fieldMetaDataJson){
			if(fieldMetaDataJson.hasOwnProperty(i)){
				if(fieldMetaDataJson[i].type=="GLOBAL_PICK_LIST" || fieldMetaDataJson[i].type=="PICK_LIST") //SBP-2788
				{
				  for(var j=0; j<fieldMetaDataJson[i].enumerationDetails.enumerationItems.length; j++)
				   {
					  if(fieldMetaDataJson[i].enumerationDetails.enumerationItems[j].picklistLabel=="Merged")
						  {
						  var options =fieldMetaDataJson[i].enumerationDetails.enumerationItems;
						    options.splice(j,1);
						    fieldMetaDataJson[i].options = options;
						  }
					  else{
						  var options = fieldMetaDataJson[i].enumerationDetails.enumerationItems;
						  fieldMetaDataJson[i].options = options;
				          }
				    }
				}
				if(fieldMetaDataJson[i].type=="PICK_LIST" || fieldMetaDataJson[i].type=="RADIO_BUTTON" 
					|| fieldMetaDataJson[i].type == "MULTI_CHECK_BOX"){
					var options = fieldMetaDataJson[i].enumerationDetails.enumerationItems;
					fieldMetaDataJson[i].options = options;
				}
				this.caseFieldMetaData[fieldMetaDataJson[i].id]=fieldMetaDataJson[i];
				
				if(fieldMetaDataJson[i].type=="TIME" || fieldMetaDataJson[i].type == "MULTI_CHECK_BOX"){
					this.caseFilterMetaData[fieldMetaDataJson[i].tableColumn]=fieldMetaDataJson[i];
				}
			}
		}	
	},
	updateOriginalTableColumnValues : function(values){
		if(values){
			this.originalTableColumnValues = values;
		}
	},
	
	getOrigianlTableColumnValues : function(){
		return this.originalTableColumnValues;
	},
	getFieldMetaDataForFieldType:function(id){
		return this.caseFieldMetaData[id];
	},
	getFilterMetaDataForField:function(name){
		return this.caseFilterMetaData[name];
	},
	getFilterMetaData:function(){
		return this.caseFilterMetaData;
	},
	getAllFieldMetaData:function(){
		return this.caseFieldMetaData;
	},
	getFormSections:function(){
		return this.formRows;
	},
	updateFormSections : function(formSectionsObj){
		this.formRows=new Object();
		if(formSectionsObj[1] == undefined){
			formSectionsObj = [formSectionsObj];
		}
		for(var i in formSectionsObj){
			if(formSectionsObj.hasOwnProperty(i)){
				var bsCols ;
				if(formSectionsObj[i].sectionType == "TABULAR_SECTION"){
					if(formSectionsObj[i].cols==0){
						var colData = formSectionsObj[i].column;
						var colArray=new Array();
						colArray[0]=colData;
						formSectionsObj[i].column= colArray;
						bsCols="col-md-12"
					}else{
						var colSize = 12/(formSectionsObj[i].cols);
						bsCols = "col-md-"+colSize;
					}
					
					if(formSectionsObj[i].column != undefined && formSectionsObj[i].column[1] == undefined){
						formSectionsObj[i].column = [formSectionsObj[i].column];
					}  
					for(var j in formSectionsObj[i].column){
						if(formSectionsObj[i].column.hasOwnProperty(j)){
							
							formSectionsObj[i].column[j].bsCols=bsCols;
							if(formSectionsObj[i].column[j].fields != undefined && formSectionsObj[i].column[j].fields[1] == undefined){
								formSectionsObj[i].column[j].fields = [formSectionsObj[i].column[j].fields];
							} 
							for(var k in formSectionsObj[i].column[j].fields){
								if(formSectionsObj[i].column[j].fields.hasOwnProperty(k)){
									var field = formSectionsObj[i].column[j].fields[k];
									var id = field.id;
									var fieldMetaData = this.getFieldMetaDataForFieldType(id);
									field.metaData = fieldMetaData;
								}
							}
						}
					}
					this.formRows[i]=formSectionsObj[i];
				} else {
				// it is a sub form--- [ sectionType == GRID_SECTION]
					// extract table column for showing the added record info
					var fieldsData = formSectionsObj[i].column.fields;
					var colSize = 12/(fieldsData.length);
					var tableDataEntry = {};
					var tableData = new Array();
					var tableEntryCount = 0;
					formSectionsObj[i].colSize = colSize;
					formSectionsObj[i].fieldsData = fieldsData;
					formSectionsObj[i].fieldsEntryList = new Array();
					formSectionsObj[i].actionButton = {};
					formSectionsObj[i].actionButton.objectId = formSectionsObj[i].objectId;
					this.formRows[i]=formSectionsObj[i];
					// extract the info for creating new record.
					
				}
			}
		}	
	},
	showPosition : function(position) {
	    var latlon = position.coords.latitude + "," + position.coords.longitude;

	    var img_url = "http://maps.googleapis.com/maps/api/staticmap?center="
	    +latlon+"&zoom=14&size=400x300&sensor=false";
	    document.getElementById("mapholder").innerHTML = "<img src='"+img_url+"'>";
	},
	showError : function(error) {
	    switch(error.code) {
	        case error.PERMISSION_DENIED:
	            x.innerHTML = "User denied the request for Geolocation."
	            break;
	        case error.POSITION_UNAVAILABLE:
	            x.innerHTML = "Location information is unavailable."
	            break;
	        case error.TIMEOUT:
	            x.innerHTML = "The request to get user location timed out."
	            break;
	        case error.UNKNOWN_ERROR:
	            x.innerHTML = "An unknown error occurred."
	            break;
	    }
	},
	
	getCaseActions : function(caseId, caseTypeId, scope) {

		var pathParams = caseTypeId + "/" + caseId;
		scope.caseService.casePermissions = new Object();
	   	scope.caseService.caseActionObjects = new Object();
		scope.restClient
				.invoke(
						REST_URLS.CASE_ACTIONS_GET,
						function(response) {

							var caseActions = {};

							if (response && response.caseActions) {
								caseActions = response.caseActions;
								if (Object.prototype.toString
										.call(caseActions) != '[object Array]') {
									caseActions = new Array();
									caseActions
											.push(response.caseActions);
								}
							} else {
								caseActions = {};
							}
								
							for(var i in caseActions){
								if(caseActions.hasOwnProperty(i)){
									if(caseActions[i].title == 'Assign to User' || caseActions[i].title == 'Delete' )
										{
									scope.caseService.casePermissions[caseActions[i].title] = true;
									scope.caseService.caseActionObjects[caseActions[i].title] = caseActions[i];
										}
								}
							}
							scope.eventBus.fireEvent(EventConstants.CASE_RECORD_ACTIONS_LOADED, response, scope);

						},
						function() {
							scope.eventBus
									.fireEvent(
											NotificationConstants.ERROR,
											 MessageConstants.RESTCALL_ERROR  + REST_URLS.CASE_ACTIONS_GET.url);
						}, null, null, scope, pathParams);
	},
	
	//Case Actions
	invokeCaseAction : function(scope, action, caseId, caseTypeId, refreshUrlForInstance) {
		scope.refreshUrlForInstance = refreshUrlForInstance;
		switch(action.actionType){
		case CASE_ACTION_CONSTANTS.STANDARD:				
			this.invokeStandardAction(scope, action, caseId, caseTypeId);				
			break;
		case CASE_ACTION_CONSTANTS.INVOKE_JS:
			this.invokeJS(scope, action);
			break;	
		case CASE_ACTION_CONSTANTS.INVOKE_JSP:
			this.invokeJSP(scope, action);
			break;
		case CASE_ACTION_CONSTANTS.CUSTOM:
			this.invokeCustomAction(scope, action);
			break;
		default :
			break;
	}
	},
	
	invokeCustomAction : function(scope, action){
		switch(action.actionSubType){
		case CASE_ACTION_CONSTANTS.INVOKE_JS:
			this.invokeJS(scope, action);
			break;	
		case CASE_ACTION_CONSTANTS.INVOKE_JSP:
			this.invokeJSP(scope, action);
			break;
		default :
			break;
		}
	},
	
	invokeStandardAction : function(scope, action, caseId, caseTypeId) {
		scope.caseId = caseId;
		switch(action.actionId){
		case CASE_ACTION_CONSTANTS.DELETE:				
			scope.successFunction = this.postDeleteFunction;				
			break;
		case CASE_ACTION_CONSTANTS.ASSIGN_TO_USER:
			this.launchAssignToUserModal(scope,action,caseId,caseTypeId);
			return;
			break;	
		case CASE_ACTION_CONSTANTS.ASSIGN_TO_TEAM:
			scope.successFunction = this.postAssignToTeamFunction;
			break;
		case CASE_ACTION_CONSTANTS.CLAIM:
			scope.successFunction = undefined;
			break;
		case CASE_ACTION_CONSTANTS.COMPLETE:
			this.launchCompleteCaseTask(scope,action,caseId,caseTypeId);
			return;
			break;
		default :
			return;
	}
		
		this.invokeRESTforStandardAction(scope,action,caseId,caseTypeId);
	},
	
	
	invokeRESTforStandardAction : function(scope,action,caseId,caseTypeId,userOrTeamId){
		var restData = {};
		restData["actionId"] = action.actionId;
		restData["actionType"] = "standard";
		if(userOrTeamId){
			var data ={}
			if(action.actionId == CASE_ACTION_CONSTANTS.ASSIGN_TO_USER){
				data["userId"] = userOrTeamId;
			}else if(action.actionId == CASE_ACTION_CONSTANTS.ASSIGN_TO_TEAM){
				data["teamId"] = userOrTeamId;
			}
			jQuery.extend(restData,data);
		}
		
		scope.restClient.invoke(REST_URLS.CASE_ACTIONS_POST, function(response,status, headers, config,scope) {
			if(scope.successFunction)
				scope.successFunction(scope,caseId);
			if(scope.uuid){
				scope.eventBus.fireEvent(EventConstants.CASE_ACTION_SUCCESS+"_"+scope.uuid,action);
			}
			scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.CASE_ACTION_SUCCESS_NOTIFICATION);
		}, function(response,status, headers, config,$scope) {
			scope.eventBus.fireEvent(NotificationConstants.ERROR, MessageConstants.RESTCALL_ERROR + REST_URLS.CASE_ACTIONS_POST.url);
		},"",JSON.stringify(restData),scope,caseTypeId + "/" + caseId);
	},
	
	
	invokeJS : function(scope, action) {
		eval(action.sourceInfo);
	},
	
	invokeJSP : function(scope, action) {
		window.open(action.sourceInfo, '_blank');
	},
	
	postDeleteFunction : function(scope, caseInstanceId) {
		this.eventBus.fireEvent(EventConstants.CASE_INSTANCE_DELETED, caseInstanceId);
		if(scope.refreshUrlForInstance){
			scope.refreshUrlForInstance("CASE_CB");
		}
		var refreshElement = jQuery(".cb-table").closest("[id="+scope.selectedCaseTypeId+"_CLM]").find(".pagination-load");
		if(refreshElement)
			refreshElement.trigger( "click" );
	},
	
	launchAssignToUserModal : function(scope,action,caseId,caseTypeId) {
		var payload = {};
		payload.lookupObjectId ="";
		payload.callEvents = new Array();
		payload.caseId = caseId;
		payload.caseTypeId = caseTypeId;
		var _this = this;
		
		//adding dependent components
		scope.okClickCallback = function(userId, comment){
			if(_this.utilService.isEmpty(userId)){
				_this.partialsLoaderService.launchAlertBox("Please select a user to assign");
				return;
			} else {
				_this.partialsLoaderService.closeCaseAssignToUserModalInstance();
			}
			_this.invokeRESTforStandardAction(scope,action,caseId,caseTypeId,userId);
		};
		if(this.utilService.isEmpty(scope.partialsLoaderService)){
			scope.partialsLoaderService = this.partialsLoaderService;
		}
		if(this.utilService.isEmpty(scope.targetScope)){
			scope.targetScope = scope;//for lookup
		}
		if(this.utilService.isEmpty(scope.caseLookupService)){
			this.partialsLoaderService.launchAlertBox("Dependecy not resolved->CaseLookupService");
			return;
		}
		this.partialsLoaderService.launchCaseAssignToUserModalInstance(scope, payload);
	},
	
	launchCompleteCaseTask : function(scope,action,caseId,caseTypeId) {
		var payload = {};
		payload.comment ="";
		payload["caseId"] = caseId;
		payload["caseTypeId"] = caseTypeId;
		payload["action"] = action;
		//extract bpm_task_id start
		var bpm_task_id_extracted="";
   		var bpm_task_id = "";
   		if(!scope.getBPMTaskID())
   			{
   			bpm_task_id_extracted = "";
   			 }
   		else
   			{
   		bpm_task_id = scope.getBPMTaskID();
   		var splitedValues = bpm_task_id.split("|");
		bpm_task_id_extracted = splitedValues[0];
   			}
   		 		
		//extract bpm_task_id end
			
		payload["bpmTaskId"] = bpm_task_id_extracted;
		this.caseTaskCompleteCache["payload"]=payload;
		var _this = this;
		scope.okClickCallback = function(){
			_this.invokeRESTforStandardAction(scope,action,caseId,caseTypeId);
		};
		if(this.utilService.isEmpty(scope.partialsLoaderService)){
			scope.partialsLoaderService = this.partialsLoaderService;
		}
		this.partialsLoaderService.launchCaseCompleteActivityModal(scope, payload);
	},
	
	postAssignToTeamFunction : function(scope) {
		
	},
	//Case Actions
	
	updateCaseRecord : function(scope, updateMap) {
		var caseTypeId = "";
		var instanceId = "";
		if(scope.routeParams && scope.routeParams.caseTypeId && scope.routeParams.instanceId){
			caseTypeId = scope.routeParams.caseTypeId;
			instanceId = scope.routeParams.instanceId;
		} else {
			caseTypeId = scope.config.params.caseTypeId;
			instanceId = scope.config.params.caseInstanceId;
		}
		scope.restClient.invoke(REST_URLS.CASE_INSTANCE_DETAILS_PUT, function(response,status, headers, config,scope) {
			scope.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.CASE_UPDATE_SUCCESS_NOTIFICATION);
		}, function(response,status, headers, config,$scope) {
			scope.eventBus.fireEvent(NotificationConstants.ERROR,MessageConstants.CASE_DETAILS_UPDATE_ERROR_MESSAGE);
		},"",JSON.stringify(updateMap),scope,caseTypeId + "/" + instanceId);
	},
	
	/**
	 * Create case record
	 * @param caseTypeId
	 * @param jsonData - for case
	 */
	createCaseRecord : function(caseTypeId, jsonData){
		for(var key in jsonData){
			if(this.caseLookupCache.hasOwnProperty(key)){
				jsonData[key]=this.caseLookupCache[key].id;
			}
		}
		var filterList = this.getFilterMetaData();
		var jsonDataKeyList = Object.keys(jsonData);
		var filterKeyList = Object.keys(filterList);
		for(var filterkey in filterKeyList){
			if(filterKeyList.hasOwnProperty(filterkey)){
				for(var jsonKey in jsonDataKeyList){
					if(jsonDataKeyList.hasOwnProperty(jsonKey)){
						if(jsonDataKeyList[jsonKey] == filterKeyList[filterkey]){
							var type = this.getFilterMetaDataForField(filterKeyList[filterkey]).type;
							if(type=="TIME"){
								jsonData[jsonDataKeyList[jsonKey]] = moment(jsonData[jsonDataKeyList[jsonKey]]).format('h:mm a');
							}else if(type=="MULTI_CHECK_BOX"){
								var str = jsonData[jsonDataKeyList[jsonKey]];
								jsonData[jsonDataKeyList[jsonKey]] = str.toString();
								
							}
						}
					}
				}
			}
		} 
	
		var payload = {};
		payload["additionalProperties"] = jsonData;
		var _this = this;
		 this.restClient.invoke(REST_URLS.CASE_INSTANCE_ADD, function(response,status, headers, config) {
			 	_this.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.CREATE_RECORD_SUCCESS_NOTIFICATION);
			 	_this.eventBus.fireEvent(EventConstants.CASE_RECORD_CREATED);
			}, function(response) {
				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.CASE_INSTANCE_ADD.url,"source":'case'});
			}, "", JSON.stringify(payload), "", caseTypeId); 
	},
	
	/**
	 * Create activity record for with single-step option
	 * @param caseTypeId
	 * @param caseInstanceId
	 * @param jsonData
	 */
	createActivityRecordWithSingleStep : function(caseTypeId, caseInstanceId, subject, owner, dueDate){
		var jsonData = new Object();
		jsonData.additionalProperties=new Object();
		jsonData.additionalProperties["subject"] = subject;
		jsonData.additionalProperties["ownerType"] = "user";
		jsonData.additionalProperties["due_date"] = dueDate;
		var relatedTo = new Object();
		relatedTo["content"] = caseInstanceId;
		relatedTo["typeAttribute"] = caseTypeId;
		var _this = this;
		if(this.caseLookupCache.payload!=undefined &&(this.caseLookupCache.payload.username==owner)){
			jsonData.additionalProperties["owner_id"]=  this.caseLookupCache.payload.id;
		}
		jsonData["relatedTo"] = relatedTo;
		this.restClient.invoke(REST_URLS.CASE_TASK_CREATE, function(response) {
			if (response){
				_this.eventBus.fireEvent(NotificationConstants.SUCCESS,	MessageConstants.TASK_CREATION_SUCCESS_NOTIFICATION);
				_this.eventBus.fireEvent(EventConstants.ACTIVITY_RECORD_CREATED);
			}
		}, function(response) {
			_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.CASE_TASK_CREATE.url,"source":'case'});
		}, null, jsonData);
	},
	
	/**
	 * Create case activity record with case form
	 * @param caseTypeId
	 * @param caseInstanceId
	 * @param jsonData
	 */
	createActivityRecord : function(caseTypeId, caseInstanceId, jsonData){
		for(var key in jsonData){
			if(this.caseLookupCache.hasOwnProperty(key)){
				jsonData[key]=this.caseLookupCache[key].id;
			}
		}
		var filterList = this.getFilterMetaData();
		var jsonDataKeyList = Object.keys(jsonData);
		var filterKeyList = Object.keys(filterList);
		for(var filterkey in filterKeyList){
			if(filterKeyList.hasOwnProperty(filterkey)){
				for(var jsonKey in jsonDataKeyList){
					if(jsonDataKeyList.hasOwnProperty(jsonKey)){
						if(jsonDataKeyList[jsonKey] == filterKeyList[filterkey]){
							var type = this.getFilterMetaDataForField(filterKeyList[filterkey]).type;
							if(type=="TIME"){
								jsonData[jsonDataKeyList[jsonKey]] = moment(jsonData[jsonDataKeyList[jsonKey]]).format('h:mm a');
							}else if(type=="MULTI_CHECK_BOX"){
								var str = jsonData[jsonDataKeyList[jsonKey]];
								jsonData[jsonDataKeyList[jsonKey]] = str.toString();
								
							}
						}
					}
				}
			}
		} 
	
		var payload = new Object();
		payload["additionalProperties"] = jsonData;
		var relatedTo = new Object();
		relatedTo["content"] = caseInstanceId;
		relatedTo["typeAttribute"] = caseTypeId;

		payload["relatedTo"] = relatedTo;
		var _this = this;
		this.restClient.invoke(REST_URLS.CASE_TASK_CREATE, function(response) {
			    _this.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.CREATE_RECORD_SUCCESS_NOTIFICATION);
			    _this.eventBus.fireEvent(EventConstants.ACTIVITY_RECORD_CREATED);
			}, function() {
				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.CASE_TASK_CREATE.url,"source":'case'});
			}, null, JSON.stringify(payload), "", "");	
	},
	
	/**
	 * Get case activities
	 * @param caseTypeId
	 * @param caseInstanceId
	 * @param pageNumber
	 * @param pageSize
	 * @param uuid - optional(use for non-shared events)
	 */
	getCaseActivities : function(caseTypeId, caseInstanceId, pageNumber, pageSize, uuid){

		var searchQuery = {};
		var pathParams = caseTypeId + "/" + caseInstanceId;

		searchQuery["pageSize"] = pageSize;
		searchQuery["pageNum"] = pageNumber;
		searchQuery["pageCountReq"] = "true";

		var includeBusinessData = false;

		searchQuery["includeBusinessData"] = includeBusinessData;

		var searchQueryJson = JSON.stringify(searchQuery);
		var _this = this;
		this.restClient.invoke(REST_URLS.CASE_TASK_DETAILS_POST,function(response, status, headers, config) {
				var caseActivitiesPayload = new Object();
				if (response && response.caseTasks) {
					caseActivitiesPayload.caseActivities = response.caseTasks;
				} else {
					caseActivitiesPayload.caseActivities = null;
				}
				if (response && response.totalRecords) {
					caseActivitiesPayload.totalRecords = response.totalRecords;
				}
				var event = uuid?EventConstants.CASE_ACTIVITIES_LOADED+"_"+uuid:EventConstants.CASE_ACTIVITIES_LOADED;
				_this.eventBus.fireEvent(event, caseActivitiesPayload);
			}, function(response, status, headers, config) {
				
			}, null, searchQueryJson, "", pathParams);
	},
	
	/**
	 * Get case workflows
	 * @param caseTypeId
	 * @param caseInstanceId
	 * @param pageNumber
	 * @param pageSize
	 * @param uuid - optional, to be used for non-shared events
	 */
	getCaseWorkflows : function(caseTypeId, caseInstanceId, pageNumber, pageSize, uuid){
		
		var searchQuery ={};
	  	searchQuery["pageSize"]=pageSize;
		searchQuery["pageNum"]=pageNumber;
		searchQuery["pageCountReq"]="true";
		searchQuery["includeBusinessData"]="false";
		var searchQueryJSON = JSON.stringify(searchQuery);
		
		var pathParams = caseTypeId + "/" + caseInstanceId;
		var _this = this;
		this.restClient.invoke(REST_URLS.CASE_PROCESS_INSTANCE_POST,function(response,status,headers,config){
			if(response && response.caseProcesses){
				var caseWorkflowsPayload = new Object();
				caseWorkflowsPayload.caseWorkflows = response.caseProcesses;
				caseWorkflowsPayload.recordCount = response.recordCount;
				caseWorkflowsPayload.totalRecords = response.totalRecords;
				var event = uuid?EventConstants.CASE_WORKFLOWS_LOADED+"_"+uuid:EventConstants.CASE_WORKFLOWS_LOADED;
				_this.eventBus.fireEvent(event,caseWorkflowsPayload);
			}
		},function(response,status,headers,config){
			_this.eventBus.fireEvent(NotificationConstants.ERROR, MessageConstants.RESTCALL_ERROR  + REST_URLS.CASE_PROCESS_INSTANCE_POST.url);
		},null,searchQueryJSON,"", pathParams);
	},
	
	/**
	 * Change the status of case workflow
	 * @param caseTypeId
	 * @param caseInstanceId
	 * @param instanceId
	 * @param status
	 * @param uuid - optional, to be used for non-shared events
	 */
	changeCaseWorkflowStatus : function(caseTypeId, caseInstanceId, instanceId, status, uuid){
		var pathParams = caseTypeId + "/" + caseInstanceId + "/processes/" + status + "/" + instanceId;
		var _this = this;
		this.restClient.invoke(REST_URLS.CASE_PROCESS_CHANGE_STATUS_POST, function(response,status, headers, config) {
				_this.eventBus.fireEvent(NotificationConstants.SUCCESS,status +"successfully invoked on the process");
				var event = uuid?EventConstants.CASE_WORKFLOW_STATUS_CHANGED+"_"+uuid:EventConstants.CASE_WORKFLOW_STATUS_CHANGED;
				_this.eventBus.fireEvent(event,response);
			}, function(response,status, headers, config) {
				_this.eventBus.fireEvent(NotificationConstants.ERROR,"Unable to invoke " + status + "on the process.");
			},"","","",pathParams);
	},
	
	/**
	 * Gets time logs for case activities
	 * @param caseTypeId
	 * @param caseInstanceId
	 * @param pageNumber
	 * @param pageSize
	 * @uuid - optional, for non-shared events
	 */
	getCaseHoursLogged : function(caseTypeId, caseInstanceId, pageNumber, pageSize, uuid){
		var searchQuery = {};
		searchQuery["pageSize"] = pageSize;
		searchQuery["pageNum"] = pageNumber;
		searchQuery["pageCountReq"] = "true";
		searchQuery["includeBusinessData"] = "false";
		var searchQueryJSON = JSON.stringify(searchQuery);

		var pathParams = caseTypeId + "/" + caseInstanceId;
		var _this = this;
		this.restClient.invoke(REST_URLS.CASE_HOURS_LOGGED_POST, function(response) {
			var caseHoursPayload = {};
			if (response && response.hoursLogged) {
				caseHoursPayload.caseHoursLogged = response.hoursLogged;
				caseHoursPayload.hoursLoggedCount = response.totalRecords;
			}	
			var event = uuid?EventConstants.CASE_ACTIVITIES_LOADED+"_"+uuid:EventConstants.CASE_ACTIVITIES_LOADED;
			_this.eventBus.fireEvent(event,caseHoursPayload);
		},				
		function() {
			_this.eventBus.fireEvent(NotificationConstants.ERROR,MessageConstants.RESTCALL_ERROR  +REST_URLS.CASE_HOURS_LOGGED_POST.url);
		}, null, searchQueryJSON, "", pathParams);
	},
	/**
	 * Get case form
	 * @param caseTypeId
	 * @param uuid - optional
	 */
	getCaseForm : function(caseTypeId, uuid){
		var parameters = new Array();
		var param1 = new Object();
		param1.name = "mode";
		param1.value = "add";
		parameters.push(param1);
		var pathparam = caseTypeId;
		var _this = this;
		this.restClient.invoke(REST_URLS.CASE_FORM, function(response, status, headers, config) {
			if(response && response.platform){
				var caseFormPayload = response.platform["form"];
				var caseEvent = uuid?EventConstants.CASE_FORM_LOADED+"_"+uuid:EventConstants.CASE_FORM_LOADED;
				_this.eventBus.fireEvent(caseEvent, caseFormPayload);
			}
		}, function(response, status, headers, config) {
			_this.eventBus.fireEvent(NotificationConstants.ERROR, MessageConstants.RESTCALL_ERROR  + REST_URLS.CASE_FORM.url);
		},parameters, "", "", pathparam);
	
	},
	
	/**
	 * Get activity form
	 * @param uuid - optional
	 */
	getActivityForm : function(uuid) {
		var parameters = new Array();
		var param1 = new Object();
		param1.name = "mode";
		param1.value = "add";
		parameters.push(param1);
		var pathparam ="tasks/-1";
		var _this = this;
		this.restClient.invoke(REST_URLS.CASE_FORM, function(response,
			status, headers, config, scope) {
			if(response && response.platform){
				var activityFormPayload = response.platform["form"];
				var caseEvent = uuid?EventConstants.CASE_FORM_LOADED+"_"+uuid:EventConstants.CASE_FORM_LOADED;
				_this.eventBus.fireEvent(caseEvent, activityFormPayload);
			}
		}, function(response, status, headers, config, scope) {
			_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.CASE_SERVICE.url,"source":scope.instance});
		},parameters, "", "", pathparam);
	}
	
});
(function (){

	var CaseServiceProvider = Classes.extend({

		instance: new CaseService(),
		/**
    	 * Initialize and configure CaseService
    	 * @return CaseService
     	*/ 
		$get:['RestServiceProvider','EventBus','PartialsLoaderService','UtilService',function(RestServiceProvider,EventBus,PartialsLoaderService,UtilService){
			this.instance.restClient = RestServiceProvider;
			this.instance.eventBus = EventBus;
			this.instance.partialsLoaderService = PartialsLoaderService;
			this.instance.utilService = UtilService;
			return this.instance;
		}]
	});

	angular.module('SBPM.CaseService',[])
		.provider('CaseService',CaseServiceProvider);
}());