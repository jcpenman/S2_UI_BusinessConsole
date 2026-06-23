// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var GadgetService = Classes.extend({

	allowedCollaborationTasks : new Object(),
	
	isProcessDetailsExpanded : false,
	
	isTaskDetailsExpanded : false,
	
	isCaseDetailsExpanded : false,
	
	parentTaskId : new Object(),
	
	noDataMesssage : new Object(),
	
	detailsPayload : new Object(),

	showAcceptMultipleTimes : true,
	 
	setShowAcceptMultipleTimes : function(showAcceptMultipleTimes){
 		this.showAcceptMultipleTimes = showAcceptMultipleTimes;
 	},
	 
	getShowAcceptMultipleTimes : function(){
 		return this.showAcceptMultipleTimes;
 	},
	
	initTaskDetailsChildCount : function($scope){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","initTaskDetailsChildCount()"));
		$scope.cancelledCount = 0;
		$scope.completedCount = 0;
		$scope.errorCount = 0;
		$scope.expiredCount = 0;
		$scope.suspendedCount = 0;
		$scope.activeCount = 0;
		$scope.totalChildTaskCount = 0;
		$scope.othersCount = 0;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","initTaskDetailsChildCount()"));
	},
	
	actionSuccessDetailCallback : function($scope,taskId,action,finalStatus) {
		
		$scope.gadgetService.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","actionSuccessDetailCallback()"));
		
		$scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
		$scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "action").replace("{1}",JSON.stringify(action)));
		$scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "finalStatus").replace("{1}",JSON.stringify(finalStatus)));
		
		var childTasks = $scope.lmService.getCachedChildTaskForGroupTask().filter(function(task){
				if(task.id == taskId) return task;
			});
		
		$scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "childTasks").replace("{1}",JSON.stringify(childTasks)));
		
		if( (action.toLowerCase() == TASK_ACTION_CONSTANTS.SET_STATUS || action.toLowerCase() == TASK_ACTION_CONSTANTS.SUSPEND || action.toLowerCase() == TASK_ACTION_CONSTANTS.RESUME)  && childTasks.length>0){
			
			$scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "visibleChildTaskList").replace("{1}",JSON.stringify($scope.visibleChildTaskList)));
			if($scope.visibleChildTaskList){
				var modifiedList = $scope.visibleChildTaskList.filter(function(task){
					if(task.id == taskId){
						return task;
					}
				});
				
				for(var i =0; i<modifiedList.length;i++){
					modifiedList[i].status = finalStatus;
				}
				
				this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "modifiedList").replace("{1}",JSON.stringify(modifiedList)));
			}
			
			if($scope.taskDetails.status.toLowerCase() == TASK_STATUS_CONSTANTS.ACTIVE){
				$scope.activeCount = $scope.activeCount -1;
			}else if($scope.taskDetails.status.toLowerCase() == TASK_STATUS_CONSTANTS.COMPLETED){
				$scope.completedCount = $scope.completedCount -1;
			}else if ($scope.taskDetails.status.toLowerCase() == TASK_STATUS_CONSTANTS.CANCELLED){
				$scope.cancelledCount = $scope.cancelledCount -1;
			}else {
				$scope.othersCount = $scope.othersCount -1
			}
			
			if(finalStatus.toLowerCase() == TASK_STATUS_CONSTANTS.ACTIVE){
				$scope.activeCount = $scope.activeCount +1;
			}else if(finalStatus.toLowerCase() == TASK_STATUS_CONSTANTS.COMPLETED){
				$scope.completedCount = $scope.completedCount +1;
			}else if (finalStatus.toLowerCase() == TASK_STATUS_CONSTANTS.CANCELLED){
				$scope.cancelledCount = $scope.cancelledCount +1;
			}else {
				$scope.othersCount = $scope.othersCount +1
			}
			
			if($scope.activeCount <0){
				$scope.activeCount =0;
			}if($scope.cancelledCount <0){
				$scope.cancelledCount =0
			}if($scope.completedCount <0){
				$scope.completedCount =0;
			}if($scope.othersCount <0){
				$scope.othersCount =0 ;
			}
			
		}
		$scope.taskDetails.status = finalStatus.charAt(0).toUpperCase() + finalStatus.substr(1).toLowerCase();
		$scope.taskDetails.statusIconSrc = $scope.gadgetService.getActionStatusIcon(finalStatus);
		$scope.resolvePermissionsForTaskActions();
		if(action == 'delete'){
			$scope.partialsLoaderService.closeTaskDetailsModal();
		}
		else {
			$scope.getTaskDetailByTaskId(taskId);
		}
		$scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskDetailsInbox").replace("{1}",JSON.stringify($scope.taskDetailsInbox)));
		if($scope.taskDetailsInbox===true){
			return; //Do not fire the Grid Update Event. This will be updated on Modal Close.
		}
		$scope.gadgetService.listManagementUtilService.actionSuccessCallbackListManagement($scope,taskId,action,finalStatus);
		$scope.gadgetService.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","actionSuccessDetailCallback()"));
	},
	
	
	getPriorityName : function(priority){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getPriorityName()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "priority").replace("{1}",JSON.stringify(priority)));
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
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getPriorityName()").replace("{1}",JSON.stringify(priorityName)));
		return priorityName;
	},

	getPriorityColor : function(priorityName) {
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getPriorityColor()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "priorityName").replace("{1}",JSON.stringify(priorityName)));
		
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
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getPriorityColor()").replace("{1}",JSON.stringify(priorityColor)));
		return priorityColor;
	},
	
	getActionStatusIcon : function(status) {

		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getActionStatusIcon()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "status").replace("{1}",JSON.stringify(status)));
		var statusIcon="";

		if (status == 'active' || status == 'resubmitted') {
			statusIcon = 'bc-img-task-status-active';
		} else if (status == 'new') {
			statusIcon = 'bc-img-task-status-new';
		} else if (status == 'suspended') {
			statusIcon = 'bc-img-task-status-suspended';
		} else if (status == 'cancelled') {
			statusIcon = 'bc-img-task-status-cancelled';
		} else if (status == 'completed') {
			statusIcon = 'bc-img-task-status-completed';
		} else if (status == 'error') {
			statusIcon = 'bc-img-task-status-error';
		} else if (status == 'expired') {
			statusIcon = 'bc-img-task-status-expired';	
		} else if (status == 'scheduled') {
			statusIcon = 'bc-img-task-status-scheduled';
		}

		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getActionStatusIcon()").replace("{1}",JSON.stringify(statusIcon)));
		return statusIcon;

	},
	
	getDuration : function(dateCreated) {
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getDuration()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "dateCreated").replace("{1}",JSON.stringify(dateCreated)));
		
		var createdDate = new Date(new Date(dateCreated).toGMTString());
		var currentDate = new Date(new Date().toGMTString());
		var duration = currentDate - createdDate;
		duration /= 1000;
		var seconds = duration % 60;
		duration /= 60;
		var minutes = duration % 60;
		duration /= 60;
		var hours = duration % 24;
		duration /= 24;
		var days = duration;

		var durationObject = new Object;
		// Display string
		var durationString = "";
		durationString = (Math.floor(days) > 0 ? Math.round(days * 100) / 100
				+ " "+LabelConstants.DAYS : (Math.floor(hours) > 0 ? Math.round(hours * 100) / 100
				+ " "+LabelConstants.HOURS : (Math.floor(minutes) > 0 ? Math.round(minutes * 100)
				/ 100 + " "+LabelConstants.MINUTES : Math.round(seconds * 100) / 100 + " "+LabelConstants.SECONDS)));
		durationString = durationString.split(" ");
		durationObject["durationValue"] = durationString[0];
		durationObject["durationSuffix"] = durationString[1];
		var durationStringLocalized = LabelConstants.HOVER_DURATION;
		//Display on hover
		durationObject["hoverString"] = durationStringLocalized.replace('{0}',Math.floor(days))
					.replace('{1}',Math.floor(hours)).replace('{2}',Math.floor(minutes)).replace('{3}',Math.floor(seconds));

		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getDuration()").replace("{1}",JSON.stringify(durationObject)));
		return durationObject;
	},
	
	parseDuration : function (duration){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","parseDuration()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "duration").replace("{1}",JSON.stringify(duration)));
		if(!duration){
			return new Object();
		}
		var parsedDuration = JSON.parse(JSON.stringify(eval("(" + duration+ ")")));
		var durationObject = new Object;
		
		if(parsedDuration){
			var seconds = parsedDuration.SECONDS;
			var minutes = parsedDuration.MINUTES;
			var hours = parsedDuration.HOURS;
			var days = parsedDuration.DAYS;
			
			
			//Display string
			var durationString = "";
			durationString = (Math.floor(days) > 0 ? Math.round(days*100)/100 + " "+LabelConstants.DAYS : (Math.floor(hours) > 0 ? Math.round(hours*100)/100 + " "+LabelConstants.HOURS : (Math.floor(minutes) > 0 ? Math.round(minutes*100)/100 + " "+LabelConstants.MINUTES : Math.round(seconds*100)/100 + " "+LabelConstants.SECONDS)));
			durationString = durationString.split(" ");
			durationObject["durationValue"] = durationString[0];
			durationObject["durationSuffix"] = durationString[1];
			var durationStringLocalized = LabelConstants.HOVER_DURATION;
			//Display on hover
			durationObject["hoverString"] = durationStringLocalized.replace('{0}',Math.floor(days))
						.replace('{1}',Math.floor(hours)).replace('{2}',Math.floor(minutes)).replace('{3}',Math.floor(seconds));
			}
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","parseDuration()").replace("{1}",JSON.stringify(durationObject)));
		return durationObject;
	},
	
	/**
	 * Get duration for case 
	 * @param dateCreated
	 */
	getCaseDuration: function(dateCreated){
		var userDateTimeFormat = this.sharedService.getUserPreferenceByName('currentUserDateFormat').toUpperCase() + ' '
 			+ this.sharedService.getUserPreferenceByName('currentUserTimeFormat');
		var duration = moment().valueOf() - moment(dateCreated,userDateTimeFormat).valueOf();
		duration /= 1000;
		var seconds = duration % 60;
		duration /= 60;
		var minutes = duration % 60;
		duration /= 60;
		var hours = duration % 24;
		duration /= 24;
		var days = duration;
		
		var durationObject = new Object;
		// Display string
		var durationString = "";
		durationString = (Math.floor(days) > 0 ? Math
			.round(days * 100) / 100 + " " + LabelConstants.DAYS : (Math.floor(hours) > 0 ? Math
			.round(hours * 100) / 100 + " " + LabelConstants.HOURS
			: (Math.floor(minutes) > 0 ? Math
					.round(minutes * 100) / 100 + " " + LabelConstants.MINUTES : Math
					.round(seconds * 100) / 100 + " "+ LabelConstants.SECONDS)));
		durationString = durationString.split(" ");
		durationObject["durationValue"] = durationString[0];
		durationObject["durationSuffix"] = durationString[1];
		// Display on hover
		durationObject["hoverString"] = Math.floor(days) + "d "
			+ Math.floor(hours) + "h "
			+ Math.floor(minutes) + "m "
			+ Math.floor(seconds) + "s";
		return durationObject;
	},
	
	getProcessStatusName : function(statusId){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getProcessStatusName()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "statusId").replace("{1}",JSON.stringify(statusId)));
		
		var processStatus = "";
		if (statusId == 1) {
			processStatus=  'Running';
		}
		else if (statusId == 2) {
			processStatus =  'Completed';
		}
		else if (statusId == 4) {
			processStatus = 'Failed';
		}else{
			processStatus= 'Others';
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getProcessStatusName()").replace("{1}",JSON.stringify(processStatus)));
		return processStatus;
	},
	
	getProcessStatusIconByName 	: function(statusName){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getProcessStatusIconByName()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "statusName").replace("{1}",JSON.stringify(statusName)));
		
		var statusIcon = "";
		if (statusName == '1') {
			statusIcon =  'bc-img-task-status-active';
		}
		else if (statusName == '2') {
			statusIcon =  'bc-img-process-status-completed';
		}
		else if (statusName == '4') {
			statusIcon =  'bc-img-process-status-error';
		}else{
			statusIcon =  'bc-img-process-status-others';
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getProcessStatusIconByName()").replace("{1}",JSON.stringify(statusIcon)));
		return statusIcon;
	},
	
	getTaskStatusIconByName : function(statusName){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getTaskStatusIconByName()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "statusName").replace("{1}",JSON.stringify(statusName)));

		var statusIcon = "";
		if (statusName == 'active'
				|| statusName == 'resubmitted') {
			statusIcon = 'bc-img-task-status-active';
		} else if (statusName == 'new') {
			statusIcon = 'bc-img-task-status-new';
		} else if (statusName == 'suspended') {
			statusIcon = 'bc-img-task-status-suspended';
		} else if (statusName == 'cancelled') {
			statusIcon = 'bc-img-task-status-cancelled';
		} else if (statusName == 'completed') {
			statusIcon = 'bc-img-task-status-completed';
		} else if (statusName == 'error') {
			statusIcon = 'bc-img-task-status-error';
		} else if (statusName == 'expired') {
			statusIcon = 'bc-img-task-status-expired';
		} else if (statusName == 'scheduled') {
			statusIcon = 'bc-img-task-status-scheduled';
		} else if (PROCESS_STATUS_RUNNING.indexOf(statusName) > -1) {
			statusIcon = 'bc-img-task-status-active';
		} else if (PROCESS_STATUS_FAILED.indexOf(statusName) > -1) {
			statusIcon = 'bc-img-task-status-error';
		} else if (PROCESS_STATUS_OTHERS.indexOf(statusName) > -1) {
			statusIcon = 'bc-img-task-status-others';
		} else if (PROCESS_STATUS_COMPLETED.indexOf(statusName) > -1) {
			statusIcon = 'bc-img-task-status-completed';
		}else if(statusName == 'open'){
			statusIcon = 'bc-img-task-status-active';
		}else {
			statusIcon = 'bc-img-task-status-others';
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT_WITH_RETURN.replace("{0}","getTaskStatusIconByName()").replace("{1}",JSON.stringify(statusIcon)));
		return statusIcon;
	},
	
	/**
	 * Gets status icons for cases
	 * @param statusName
	 */
	getCaseStatusIconByName : function(statusName){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCaseStatusIconByName")+",\tParams: statusName="+statusName);
		statusName = statusName.toLowerCase();
		if (statusName == 'open') {
			return 'bc-case-status-icon-open-28';
		}
		else if (statusName == 'reopen') {
			return 'bc-case-status-icon-reopen-28';
		} else if (statusName == 'pending') {
			return 'bc-case-status-icon-pending-28';
		} else if (statusName == 'new') {
			return 'bc-case-status-icon-new-28';
		} else if (statusName == 'closed') {
			return 'bc-case-status-icon-closed-28';
		} else if (statusName == 'resolved') {
			return 'bc-case-status-icon-resolved-28';
		} else if (statusName == 'expired') {
			return 'bc-img-task-status-expired';
		} else if (statusName == 'scheduled') {
			return 'bc-img-task-status-scheduled';
		} else if (PROCESS_STATUS_RUNNING.indexOf(statusName) > -1) {
			return 'bc-img-task-status-active';
		} else if (PROCESS_STATUS_FAILED.indexOf(statusName) > -1) {
			return 'bc-img-task-status-error';
		} else if (PROCESS_STATUS_OTHERS.indexOf(statusName) > -1) {
			return 'bc-img-task-status-others';
		} else if (PROCESS_STATUS_COMPLETED.indexOf(statusName) > -1) {
			return 'bc-img-task-status-completed';
		}else if(statusName == 'open'){
			return 'bc-img-task-status-active';
		}else {
			return 'bc-img-task-status-others';
		}
	},
	
	getWorkflowStatusIconByName : function(statusName){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getCaseStatusIconByName")+",\tParams: statusName="+statusName);
		if (statusName == 'Started' || statusName == 'resubmitted') {
			return 'bc-img-task-status-active';
		}
		else if (statusName == 'Ready') {
			return 'bc-img-task-status-new';
		}else if (statusName == 'Completed') {
			return 'bc-img-task-status-completed';
		}else {
			return 'bc-img-task-status-others';
		}
	},
	
	launchDBOProcessDetailsModal : function(instanceId,pKey,modelType,deployVersion,status){
		var DBOAppspaceAlias = "bc.dashboard.ipeProcessDetails";
        var params = {"instanceId":instanceId,"modelId":pKey,"deployVersion":deployVersion,"status":status,"engine":PROCESS_ENGINE.DBO,"pKey":pKey,
            "modelVersion":deployVersion};
		this.appspaceUtilityService
		.newAppspaceModal()
		.showHeader(false)
		.showRefreshIcons(true)
		.showSideBars(true)
		.params(params)
		.scope(this.rootScope)
		.appspaceAlias(DBOAppspaceAlias)
		.setRefreshEvent('LAUNCH_INSTANCE_DRAWER',params)
		.windowClass(BC_GADGET_MODALS.DETAILS_PAGE_DBO)
		.launchAppspace(false);
	},
	
	launchProcessDetailsModal : function(instanceId, pKey,modelType,deployVersion,status){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchProcessDetailsModal()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "instanceId").replace("{1}",JSON.stringify(instanceId)));

		if((modelType && modelType == ProcessTypeConstants.DBO_PROCESS_TYPE)){
			this.launchDBOProcessDetailsModal(instanceId,pKey,modelType,deployVersion,status);
		}else{
			var payload = {};
			payload.instanceId = instanceId;
			payload.taskInstanceType = "process";
			payload.callableType = "process";
			payload.typeId = pKey;
			payload.source = "details";
			this.detailsPayload[WORKSTREAM_TYPE_CONSTANT.PROCESS_TYPE] = payload;
			this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "payload").replace("{1}",JSON.stringify(payload)));
			
			this.showDashboardLoader();
			this.partialsLoaderService.launchProcessDetailsModal(payload);
			this.hideDashboardLoader();
			
			this.updateModalWidth(this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.PROCESS_DETAILS_PANEL),INSTANCE_DETAILS_CONSTANTS.PROCESS_DETAILS_PANEL);
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchProcessDetailsModal()"));
	},
	
	launchCaseDetailsModal : function(caseInstanceId, caseTypeId){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchCaseDetailsModal()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "caseInstanceId").replace("{1}",JSON.stringify(caseInstanceId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "caseTypeId").replace("{1}",JSON.stringify(caseTypeId)));
		var payload = {};
		payload.caseInstanceId = caseInstanceId;
		payload.taskInstanceType = "case";
		payload.callableType = "case";
		payload.caseTypeId = caseTypeId;
		payload.source = "details";
		this.detailsPayload[WORKSTREAM_TYPE_CONSTANT.CASE_TYPE] = payload;
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "payload").replace("{1}",JSON.stringify(payload)));
		
		this.showDashboardLoader();
		this.partialsLoaderService.launchCaseDetailsModal(payload);
		this.hideDashboardLoader();
		
		this.updateModalWidth(this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.PROCESS_DETAILS_PANEL),INSTANCE_DETAILS_CONSTANTS.PROCESS_DETAILS_PANEL);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchCaseDetailsModal()"));
	},
	
	launchTaskInstanceCustomizationModal : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchTaskInstanceCustomizationModal()"));
		this.partialsLoaderService.launchTaskInstanceCustomizationModal();
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchTaskInstanceCustomizationModal()"));
	},
	
	launchCaseInstanceCustomizationModal : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchCaseInstanceCustomizationModal()"));
		this.partialsLoaderService.launchCaseInstanceCustomizationModal();
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchCaseInstanceCustomizationModal()"));
	},

	/**
	 * Launch the minified default BC people picker.
	 *
	 */
	launchBCPeoplePicker :function(scope){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchBCPeoplePicker()"));
		var templateURL = this.peoplePickerService.PEOPLE_PICKER_DEFAULT_TEMPLATE;
		var taskIdList = undefined;
		var peoplePickerType = this.peoplePickerService.PEOPLE_PICKER_TYPE_CONSTANT.CALLBACK;
		var controllerScope = undefined;
		var source = undefined;
		var callBack = function(){};
		var callBackPayload =undefined;

		if(scope){
			controllerScope = scope;
		}
		
		var args = [];
		
		if(arguments && arguments.length >1){
			for(var i=1;i<arguments.length;i++){
				args.push(arguments[i]);
			}
		}
		
		callBack = function(list){
			
			if(args){
				if(this.utilService.getType(args) == this.utilService.DATATYPE_CONSTANTS.STRING){
					args = [args];
				}
				for(var i=0;i<args.length;i++){
					if(args[i]){ 
						var splitedArgs = args[i].split(".");
						var finalObj;
						if(!controllerScope[splitedArgs[0]]){
							controllerScope[splitedArgs[0]]= {};
						}
						finalObj = controllerScope[splitedArgs[0]];
						
						if(splitedArgs.length >1){ // using classic approach to support backward compatibility.
							for(var j=1;j<splitedArgs.length-1 && finalObj;j++){
								if(!finalObj[splitedArgs[j]]) {
									finalObj[splitedArgs[j]] = {};
								}
								finalObj = finalObj[splitedArgs[j]];
							}
							finalObj[splitedArgs[splitedArgs.length-1]] = list.toString();
						}else{
							controllerScope[splitedArgs[0]] = list.toString();
						}
					}
				}
			}
		}
		
		this.peoplePickerService.launchBCPeoplePicker(templateURL,taskIdList,peoplePickerType,controllerScope,source,callBack,callBackPayload);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchBCPeoplePicker()"));
	},
	
	launchTaskDetailsModal : function(instanceId, typeId,selectedChildTask,params, type, uuid){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchTaskDetailsModal()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "instanceId").replace("{1}",JSON.stringify(instanceId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "typeId").replace("{1}",JSON.stringify(typeId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "selectedChildTask").replace("{1}",JSON.stringify(selectedChildTask)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "params").replace("{1}",JSON.stringify(params)));
		
		var payload = {};
		payload.instanceId = instanceId ? instanceId.toString() : undefined;
		payload.type = "tlm";
		payload.activityStreamType = "STANDALONE";
		payload.typeId = typeId;
		payload.selectedChildTask = selectedChildTask ? selectedChildTask.toString : undefined;
		payload.source = "details";
		payload.type = type;
		payload.uuid = uuid;
		
		if(params && Object.keys(params).length > 0){
			var paramKeys = Object.keys(params);
			for(var i=0;i<paramKeys.length;i++){
				payload[paramKeys[i]] = params[paramKeys[i]];
			}
		}
		
		this.detailsPayload[WORKSTREAM_TYPE_CONSTANT.TASK_TYPE] = payload;
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "payload").replace("{1}",JSON.stringify(payload)));

		this.showDashboardLoader();
		this.partialsLoaderService.launchTaskDetailsModal(payload);
		this.hideDashboardLoader();
	
		this.updateModalWidth(this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.TASK_DETAILS_PANEL),INSTANCE_DETAILS_CONSTANTS.TASK_DETAILS_PANEL);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchTaskDetailsModal()"));
	},
	
	loadCustomizeProcessDetails : function(pKey){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadCustomizeProcessDetails()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "pKey").replace("{1}",JSON.stringify(pKey)));
		
		this.showDashboardLoader();
		this.partialsLoaderService.launchProcessDetailsCustomizationModal({"pKey":pKey,"source":"customization"});
		this.hideDashboardLoader();
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","loadCustomizeProcessDetails()"));
	},
	
	loadCustomizeTaskDetails : function(taskTypeId){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadCustomizeTaskDetails()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		
		this.showDashboardLoader();
		this.partialsLoaderService.launchTaskDetailsCustomizationModal({"taskTypeId":taskTypeId,"source":"customization"});
		this.hideDashboardLoader();
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","loadCustomizeTaskDetails()"));
	},
	
	loadCustomizeStartTaskPage : function(taskTypeId){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadCustomizeTaskDetails()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		
		this.showDashboardLoader();
		this.partialsLoaderService.launchStartTaskCustomizationModal({"taskTypeId":taskTypeId,"source":"customization"});
		this.hideDashboardLoader();
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","loadCustomizeTaskDetails()"));
	},
	
	loadStartTaskPage : function(taskTypeId){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadCustomizeTaskDetails()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskTypeId").replace("{1}",JSON.stringify(taskTypeId)));
		
		this.showDashboardLoader();
		this.partialsLoaderService.launchStartTaskModal({"taskTypeId":taskTypeId,"source":"details"});
		this.hideDashboardLoader();
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","loadCustomizeTaskDetails()"));
	},
	
	loadCustomizeCaseDetails : function(caseTypeId){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","loadCustomizeCaseDetails()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "caseTypeId").replace("{1}",JSON.stringify(caseTypeId)));
		
		this.showDashboardLoader();
		this.partialsLoaderService.launchCaseDetailsCustomizationModal({"caseTypeId":caseTypeId,"source":"customization"});
		this.hideDashboardLoader();
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","loadCustomizeCaseDetails()"));
	},
	
	launchInstantTaskModal : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchInstantTaskModal()"));
		if(this.rootService.getIncludeFileStatus("instantTask") != true){
			this.rootService.setIncludeFileStatus("instantTask");
			if (this.rootScope.$$phase != '$apply' && this.rootScope.$$phase != '$digest') {
			    this.rootScope.$apply();// notify the DOM manually, Instant Task modal flag is set for lazy load. This scenario happens if we launch the modal from list management
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchInstantTaskModal()"));
	},
	
	launchStartActivityInstanceModal : function(caseTypeId, caseInstanceId){
		//to-do
		console.log('launchStartActivityInstanceModal');
	},
	
	launchActivityDetailsModal : function(caseTypeId, caseInstanceId, instanceId){
		//to-do
		console.log('launchActivityDetailsModal');
	},
	
	launchWorkflowModal : function(){
		//to-do
		console.log('launchWorkflowModal');
	},
	
	launchWorkflowDetailsModal : function(){
		//to-do
		console.log('launchWorkflowDetailsModal');
	},
	
	showDashboardLoader:function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","showDashboardLoader()"));
		jQuery('.dashboard-loader-img').show();
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","showDashboardLoader()"));
	},
	
	hideDashboardLoader:function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","hideDashboardLoader()"));
		jQuery('.dashboard-loader-img').hide();
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","hideDashboardLoader()"));
	},
	
	includePeoplePicker : function(includeDirectiveSuccessCallback,onApply,scope,taskId,context){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","includePeoplePicker()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","includePeoplePicker()"));
		
		var element = jQuery(".people-picker-placeholder");
		var src = "/socialBPMCommon/pages/base/PeoplePicker.xhtml";
		var _this = this;
		
		  var invalidURL = (src.startsWith('{{') && src.endsWith('}}'));
		  if(!invalidURL){
		  $http({
			  method: 'GET',
			  url: src
			}).then(function successCallback(response) {
				//element.append(response.data);
				
				var responseNoScripts = response.data.stripScripts(); 
				
		    	element.append(_this.$compile(responseNoScripts)(scope)); 
		    	response.data.evalScripts(); 
		    	
		    	var intervalID = setInterval(function(){
		    		try{
	    				CAF.model("jsf:defaultForm:peoplePickerDialog");
	    				clearInterval(intervalID);
	    				if(includeDirectiveSuccessCallback && _this.utilService.isUnDefined(taskId)){
	    					includeDirectiveSuccessCallback(onApply,scope,context);
	    		    	}else if(includeDirectiveSuccessCallback && _this.utilService.isDefined(taskId)){
	    		    		includeDirectiveSuccessCallback(taskId,context);
	    		    	}
		    		}catch(e){
		    			console.error("Exception in Include People Picker" + e);
		    		}
		    	}, 100);
			}, function errorCallback(response) {
				
			});
		  }
	},
	
	includeDirectiveSuccessCallback : function(onApply,scope){

		scope.gadgetService.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","includeDirectiveSuccessCallback()"));
		
		jQuery(document).off('focusin.modal');
		CAF.model("jsf:defaultForm:peoplePickerDialog").element.setAttribute("taskId",scope.peoplePicker.taskId);
		CAF.model("jsf:defaultForm:peoplePickerDialog").element.setAttribute("source",scope.peoplePicker.source);
		CAF.model("jsf:resetForm:peoplePickerClean").go();
		CAF.model("jsf:defaultForm:peoplePickerDialog")['toggle']();
		/* Implementation for Task Assignee using Open CAF people picker
		 * 
		 * 
		 * */
		if(onApply != null){
			onApply(scope);
		}
		CAF.model("jsf:defaultForm:peoplePickerDialog:peopleSearchBar:tabsForm:searchBarTabs").element.onclick=function(){
			if(!CAF.model('jsf:defaultForm:peoplePickerDialog:peopleSearchBar:tabsForm:searchBarTabs').isDisabled()){
				CAF.model('jsf:defaultForm:peoplePickerDialog:peopleSearchBar:tabsForm:refreshTabBodyCommand').raise();
			}
		};
		scope.gadgetService.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","includeDirectiveSuccessCallback()"));
	},
	
	includeDirectiveSuccessCallbackForAccept : function(onApply,scope){

		scope.gadgetService.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","includeDirectiveSuccessCallbackForAccept()"));
		
		jQuery(document).off('focusin.modal');
		CAF.model("jsf:acceptForDefaultForm:acceptForPeoplePickerDialog").element.setAttribute("taskId",scope.peoplePicker.taskId);
		CAF.model("jsf:acceptForDefaultForm:acceptForPeoplePickerDialog").element.setAttribute("source",scope.peoplePicker.source);
		CAF.model("jsf:acceptForResetForm:peoplePickerClean").go();
		CAF.model("jsf:acceptForDefaultForm:acceptForPeoplePickerDialog")['toggle']();
		
		if(onApply != null){
			onApply(scope);
		}
		CAF.model("jsf:acceptForDefaultForm:acceptForPeoplePickerDialog:peopleSearchBar:tabsForm:searchBarTabs").element.onclick=function(){
			if(!CAF.model('jsf:acceptForDefaultForm:acceptForPeoplePickerDialog:peopleSearchBar:tabsForm:searchBarTabs').isDisabled()){
				CAF.model('jsf:acceptForDefaultForm:acceptForPeoplePickerDialog:peopleSearchBar:tabsForm:refreshTabBodyCommand').raise();
			}
		}
		scope.gadgetService.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","includeDirectiveSuccessCallbackForAccept()"));
	},
	
	includeDirectiveSuccessCallbackForBasicDelegate : function(onApply,scope){
		scope.gadgetService.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","includeDirectiveSuccessCallbackForBasicDelegate()"));
		jQuery(document).off('focusin.modal');
		CAF.model("jsf:basicDelegateDefaultForm:basicDelegatePeoplePickerDialog").element.setAttribute("taskId",scope.peoplePicker.taskId);
		CAF.model("jsf:basicDelegateDefaultForm:basicDelegatePeoplePickerDialog").element.setAttribute("source",scope.peoplePicker.source);
		CAF.model("jsf:basicDelegateResetForm:peoplePickerClean").go();
		CAF.model("jsf:basicDelegateDefaultForm:basicDelegatePeoplePickerDialog")['toggle']();
		
		if(onApply != null){
			onApply(scope);
		}
		CAF.model("jsf:basicDelegateDefaultForm:basicDelegateDefaultForm:peopleSearchBar:tabsForm:searchBarTabs").element.onclick=function(){
			if(!CAF.model('jsf:basicDelegateDefaultForm:basicDelegateDefaultForm:peopleSearchBar:tabsForm:searchBarTabs').isDisabled()){
				CAF.model('jsf:basicDelegateDefaultForm:basicDelegateDefaultForm:peopleSearchBar:tabsForm:refreshTabBodyCommand').raise();
			}
		};
		scope.gadgetService.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","includeDirectiveSuccessCallbackForBasicDelegate()"));
	},
	
	launchPeoplePicker : function(scope,taskId,onApply,source){	
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchPeoplePicker()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		
		
		scope.peoplePicker = {"taskId" : taskId,"source":source};
		if((source!="TLM_SEARCH")&&(!taskId || typeof taskId == undefined || taskId.length == 0)){
			var alertMessage=MessageConstants.SELECT_TASK_ASSIGN;			
			this.partialsLoaderService.launchAlertBox(alertMessage);
			return;
		}
		
		if(CAF.model("jsf:defaultForm:peoplePickerDialog") ==null){
			this.includePeoplePicker(this.includeDirectiveSuccessCallback,onApply,scope);
		}else{
			this.includeDirectiveSuccessCallback(onApply,scope);
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchPeoplePicker()"));
	},
	
	assignToApplyCallback : function(scope){
		scope.gadgetService.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","assignToApplyCallback()"));

		var $scope = scope;
		var actionCompleteFunction = function(arg){
			var taskId = CAF.model("jsf:defaultForm:peoplePickerDialog").element.getAttribute("taskId");
			$scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
			if(taskId==""){
				return;
			}
			var source = CAF.model("jsf:defaultForm:peoplePickerDialog").element.getAttribute("source");
			if (jQuery("#selectedHidden").val() != undefined) {
				var assignedToList = jQuery("#selectedHidden").val();
				var list = assignedToList.split(',');
				
				var taskIds = new Array();
				taskId.split(',').each(function(element){					
					taskIds.push(parseInt(element));					
				});
				
				/**
				 * Fix for SBP-736 Issue-2
				 */
			if(source && source !="TLM_SEARCH"){
				var successMessage = MessageConstants.TASK_ACTION_ASSIGNED_TO;
				successMessage = successMessage.replace("{0}",taskIds).replace("{1}",list);			
				
				var jsonData = {
						"taskids": taskIds,
						 "assignedToList": list					
						 };
				
				$scope.gadgetService.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_ASSIGNTO.url));
				scope.restClient.invoke(REST_URLS.TASK_ASSIGNTO, function(response,status, headers, config,$scope) {
					$scope.gadgetService.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_ASSIGNTO.url).replace("{1}", JSON.stringify(response)));
					if(response && response.payLoad.toLowerCase() == RESPONSE_STATUS.OK){
						scope.eventBus.fireEvent(NotificationConstants.SUCCESS,successMessage);
					}
					
					/**
					 * Listen for this event for wiring
					 */
					var payload = {};
					payload.taskId = taskId;
					$scope.gadgetService.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.TASK_ASSIGN_TO_USER).replace("{1}",JSON.stringify(payload)));
					$scope.eventBus.fireEvent(EventConstants.TASK_ASSIGN_TO_USER,payload);
					
					CAF.model("jsf:defaultForm:peoplePickerDialog").element.setAttribute("taskId","");
						
				}, function(response,status, headers, config,$scope) {
					$scope.gadgetService.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_ASSIGNTO.url).replace("{1}", JSON.stringify(response)));
					$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":response,"source":$scope.instance});
				},null,jsonData,scope);
			  }	
			}
		};
		if(Event.Custom.types["CAF.Command.actionCompleteListener.#jsf:defaultForm:peoplePickerDialog:applyButton"]){
			Event.Custom.types["CAF.Command.actionCompleteListener.#jsf:defaultForm:peoplePickerDialog:applyButton"].clear();
		}
		CAF.model("jsf:defaultForm:peoplePickerDialog:applyButton").addActionCompleteListener(actionCompleteFunction); 
		$scope.gadgetService.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","assignToApplyCallback()"));
	},
	
	
	acceptTask : function(taskId, refreshGrid, params){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","acceptTask()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
		
		var _this = this;
		var acceptForList = new Array();
		acceptForList.push(this.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CUURENT_USER_ID));
		var taskIds = new Array();
		taskIds.push(taskId);
		var jsonData = {
				"taskids": taskIds,
				 "acceptForList": acceptForList
		};
		
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "jsonData").replace("{1}",JSON.stringify(jsonData)));
		this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_ACCEPTFOR.url));
		this.restClient.invoke(REST_URLS.TASK_ACCEPTFOR, function(response,status, headers, config,$scope) {
			_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_ACCEPTFOR.url).replace("{1}", JSON.stringify(response)));
			_this.eventBus.fireEvent(NotificationConstants.SUCCESS,MessageConstants.ACCEPTED_TASK+" "+taskId);
			_this.eventBus.fireEvent(EventConstants.REFRESH_TASK_DRAWER_COUNT);
			/**
			 * Listen for this event for wiring
			 */
			var payload = {};
			payload.taskId = taskId; 
			if(refreshGrid) {
				payload.refreshGrid = refreshGrid;
				payload.params = params;
			}
			_this.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.ACCEPT_TASK_SUCCESSFUL).replace("{1}",JSON.stringify(payload)));
			_this.eventBus.fireEvent(EventConstants.ACCEPT_TASK_SUCCESSFUL, payload);
				
		}, function(response,status, headers, config,$scope) {
			_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_ACCEPTFOR.url).replace("{1}", JSON.stringify(response)));
			_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR + REST_URLS.TASK_ACCEPTFOR.url});
		},null,jsonData);
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","acceptTask()"));
	},
	
	
	launchAcceptForPeoplePicker : function(scope,taskId,onApply,source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchAcceptForPeoplePicker()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		
		scope.peoplePicker = {"taskId" : taskId,"source":source};
		if((source!="TLM_SEARCH")&&(!taskId || typeof taskId == undefined || taskId.length == 0)){
			var alertMessage=MessageConstants.SELECT_TASK_ACCEPTFOR;			
			this.partialsLoaderService.launchAlertBox(alertMessage);
			return;
		}
		
		if(CAF.model("jsf:acceptForDefaultForm:acceptForPeoplePickerDialog") ==null){
			this.includePeoplePicker(this.includeDirectiveSuccessCallbackForAccept,onApply,scope);
		}else{
			this.includeDirectiveSuccessCallbackForAccept(onApply,scope);
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchAcceptForPeoplePicker()"));
	},
	
	acceptForApplyCallback : function(scope){
		
		scope.gadgetService.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","acceptForApplyCallback()"));
		
		var _scope = scope;
		if(Event.Custom.types["CAF.Command.actionCompleteListener.#jsf:acceptForDefaultForm:acceptForPeoplePickerDialog:applyButton"]){
			Event.Custom.types["CAF.Command.actionCompleteListener.#jsf:acceptForDefaultForm:acceptForPeoplePickerDialog:applyButton"].clear();
		}
		CAF.model("jsf:acceptForDefaultForm:acceptForPeoplePickerDialog:applyButton").addActionCompleteListener(function(){
			var taskId = CAF.model("jsf:acceptForDefaultForm:acceptForPeoplePickerDialog").element.getAttribute("taskId");
			if(taskId==""){
				return;
			}
			var source = CAF.model("jsf:acceptForDefaultForm:acceptForPeoplePickerDialog").element.getAttribute("source");
			if (jQuery("#acceptForSelectedHidden").val() !=undefined) {
				var acceptForList = jQuery("#acceptForSelectedHidden").val();
				var list = acceptForList.split(',');
	
				
				var taskIds = new Array();
				taskId.split(',').each(function(element){					
					taskIds.push(parseInt(element));					
				});
				
				_scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "acceptForList").replace("{1}",JSON.stringify(acceptForList)));
				_scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "list").replace("{1}",JSON.stringify(list)));
				_scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskIds").replace("{1}",JSON.stringify(taskIds)));
				
				/**
				 * Fix for SBP-736 Issue-2
				 */
				if(source && source !="TLM_SEARCH"){
					var successMessage = MessageConstants.TASK_ACTION_ACCEPTED_FOR;
					successMessage = successMessage.replace("{0}",taskIds).replace("{1}",list);
					var jsonData = {
							"taskids": taskIds,
							 "acceptForList": list					
					};
				
					_scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "jsonData").replace("{1}",JSON.stringify(jsonData)));
					_scope.gadgetService.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_ACCEPTFOR.url));
					
					_scope.restClient.invoke(REST_URLS.TASK_ACCEPTFOR, function(response,status, headers, config,$scope) {
						_scope.gadgetService.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_ACCEPTFOR.url).replace("{1}", JSON.stringify(response)));
						if(response && response.payLoad.toLowerCase() == RESPONSE_STATUS.OK){
							_scope.eventBus.fireEvent(NotificationConstants.SUCCESS,successMessage);
						}
						CAF.model("jsf:acceptForDefaultForm:acceptForPeoplePickerDialog").element.setAttribute("taskId","");
						
						/**
						 * Listen for this event for wiring
						 */
						var payload = {};
						payload.taskId = taskId;
						_scope.gadgetService.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.ACCEPT_FOR_TASK_SUCCESSFUL).replace("{1}",JSON.stringify(payload)));
						_scope.eventBus.fireEvent(EventConstants.ACCEPT_FOR_TASK_SUCCESSFUL, payload);
						
					}, function(response,status, headers, config,$scope) {
						_scope.gadgetService.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_ACCEPTFOR.url).replace("{1}", JSON.stringify(response)));
						_scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":response,"source":_scope.instance});
					},null,jsonData);	
				}		
			}	

		});
		scope.gadgetService.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","acceptForApplyCallback()"));
	},
	
	launchBasicDelegatePeoplePicker : function(scope,taskId,onApply,source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","launchBasicDelegatePeoplePicker()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
		scope.rootService = this.rootService;
		scope.peoplePicker = {"taskId" : taskId,"source":source};
		if((source!="TLM_SEARCH")&&(!taskId || typeof taskId == undefined || taskId.length == 0)){
			var alertMessage=MessageConstants.SELECT_TASK_DELEGATE;			
			this.partialsLoaderService.launchAlertBox(alertMessage);
			return;
		}
		
		if(CAF.model("jsf:basicDelegateDefaultForm:basicDelegatePeoplePickerDialog") ==null){
			this.includePeoplePicker(this.includeDirectiveSuccessCallbackForBasicDelegate,onApply,scope);
		}else{
			this.includeDirectiveSuccessCallbackForBasicDelegate(onApply,scope);
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","launchBasicDelegatePeoplePicker()"));
	},
	
	basicDelegateApplyCallback : function(scope){
		
		scope.gadgetService.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","basicDelegateApplyCallback()"));
		
		if(Event.Custom.types["CAF.Command.actionCompleteListener.#jsf:basicDelegateDefaultForm:basicDelegatePeoplePickerDialog:applyButton"]){
			Event.Custom.types["CAF.Command.actionCompleteListener.#jsf:basicDelegateDefaultForm:basicDelegatePeoplePickerDialog:applyButton"].clear();
		}
		CAF.model("jsf:basicDelegateDefaultForm:basicDelegatePeoplePickerDialog:applyButton").addActionCompleteListener(function(){
		var taskId = CAF.model("jsf:basicDelegateDefaultForm:basicDelegatePeoplePickerDialog").element.getAttribute("taskId");
		scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
		if(taskId==""){
			return;
		}
		var source = CAF.model("jsf:basicDelegateDefaultForm:basicDelegatePeoplePickerDialog").element.getAttribute("source");
		scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
			if (jQuery("#basicDelegateSelectedHidden").val() != undefined) {
		
				var basicDelegateList = jQuery("#basicDelegateSelectedHidden").val();
				var list = basicDelegateList.split(',');
				
				scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "basicDelegateList").replace("{1}",JSON.stringify(basicDelegateList)));
				scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "list").replace("{1}",JSON.stringify(list)));
				
				if(list.length > 1){
					scope.eventBus.fireEvent(NotificationConstants.ERROR,MessageConstants.SELECT_ONE_USER_TO_DELEGATE_ERROR_MESSAGE);
					return;
				}
				else if(list.length >0 && list[0].length >1){
					list = list[0];
				}else{
					scope.eventBus.fireEvent(NotificationConstants.ERROR,MessageConstants.SELECT_USER_TO_DELEGATE_ERROR_MESSAGE)
					return;
				}
					

				var taskIds = new Array();
				taskId.split(',').each(function(element){					
					taskIds.push(parseInt(element));					
				});	
				
				/**
				 * Fix for SBP-736 Issue-2
				 */
				if(source && source !="TLM_SEARCH"){
					var successMessage = MessageConstants.TASK_ACTION_DELEGATED_TO;
					successMessage = successMessage.replace("{0}",taskIds).replace("{1}",list);
					var jsonData = {
							"taskIDs": taskId,
							"sourceUserID":[scope.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.CUURENT_USER_ID)],
							 "targetUserID": list					
							 };
						
					scope.gadgetService.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "jsonData").replace("{1}",JSON.stringify(jsonData)));
					scope.gadgetService.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.TASK_DELEGATE.url));

						scope.restClient.invoke(REST_URLS.TASK_DELEGATE, function(response,status, headers, config,$scope) {
							scope.gadgetService.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.TASK_DELEGATE.url).replace("{1}", JSON.stringify(response)));
							
							var responseJSON = JSON.parse(response.message);
							var successMessage = responseJSON.Success;
							var failureMessage = responseJSON.Failure;
							
							for(var i=0;i<successMessage.length;i++)
								scope.eventBus.fireEvent(NotificationConstants.SUCCESS,successMessage[i]);
							for(var i=0;i<failureMessage.length;i++)
								scope.eventBus.fireEvent(NotificationConstants.ERROR,{"message":failureMessage[i],"source":scope.instance});
							
							CAF.model("jsf:basicDelegateDefaultForm:basicDelegatePeoplePickerDialog").element.setAttribute("taskId","");
							
							var payload = {};
							payload.taskId = taskId;
							payload.targetUserID = list;
							payload.responseJSON = responseJSON;
							
							/**
							 * Listen for this event for wiring
							 */
							scope.gadgetService.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.BASIC_DELEGATE_SUCCESSFUL).replace("{1}",JSON.stringify(payload)));
							scope.eventBus.fireEvent(EventConstants.BASIC_DELEGATE_SUCCESSFUL,payload);
			
					}, function(response,status, headers, config,$scope) {
						$scope.gadgetService.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.TASK_DELEGATE.url).replace("{1}", JSON.stringify(response)));
						$scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":response,"source":$scope.instance});
					},null,jsonData,scope);
				}		
			}

	});
		scope.gadgetService.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","basicDelegateApplyCallback()"));
	},
	
	

	collaborationAssignToApplyCallback : function(context){
		context.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","collaborationAssignToApplyCallback()"));
		
		CAF.model("jsf:defaultForm:peoplePickerDialog:applyButton").element.onclick=function(){
			setTimeout(function(){
				var modal=CAF.model("jsf:defaultForm:peoplePickerDialog");
				if(modal){
					modal.hide();
				    jQuery("#new-collaboration-modal").attr("style", "display:block;");
				}
			},100);
		CAF.model(this).go();
		var taskId = CAF.model("jsf:defaultForm:peoplePickerDialog").element.getAttribute("taskId");
		context.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
			var timeout = setInterval(function() {
				if (typeof jQuery("#selectedHidden").val() !="undefined") {
					var list =jQuery("#selectedHidden").val();
					jQuery("#collaboration-assign-to").val(list);
					var taskIds = new Array();
					taskId.split(',').each(function(element){					
						taskIds.push(parseInt(element));					
					});				
					clearInterval(timeout);
				}
			}, 100);
		};
		context.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","collaborationAssignToApplyCallback()"));
	},
	
	setAllowedCollaborationTasks : function(allowedCollaborationTasks){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setAllowedCollaborationTasks()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "allowedCollaborationTasks").replace("{1}",JSON.stringify(allowedCollaborationTasks)));
		this.allowedCollaborationTasks = allowedCollaborationTasks;
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setAllowedCollaborationTasks()"));
	},
	
	toggleInstanceModal : function(source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","toggleInstanceModal()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		if(source == INSTANCE_DETAILS_CONSTANTS.PROCESS_DETAILS_PANEL){
			// updating local cahce
			this.setDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.PROCESS_DETAILS_PANEL,!this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.PROCESS_DETAILS_PANEL));
			//updating user preferences
			this.updateSideBarPreferences(this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.PROCESS_DETAILS_PANEL),'expandProcessDetails','process');
			//updating modal dialog width
			this.updateModalWidth(this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.PROCESS_DETAILS_PANEL),source);
			if(this.utilService.isTrue(this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.PROCESS_DETAILS_PANEL))){
				this.eventBus.fireEvent(EventConstants.PROCESS_INSTANCE_DETAILS_SIDEBAR_EXPANDED);
			}else{
				this.eventBus.fireEvent(EventConstants.PROCESS_INSTANCE_DETAILS_SIDEBAR_COLLAPSED);
			}
		}else if(source == INSTANCE_DETAILS_CONSTANTS.TASK_DETAILS_PANEL){
			//updating local cahce
			this.setDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.TASK_DETAILS_PANEL,!this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.TASK_DETAILS_PANEL));
			//updating user preferences
			this.updateSideBarPreferences(this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.TASK_DETAILS_PANEL),'expandTaskDetails','task');
			//updating modal dialog width
			this.updateModalWidth(this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.TASK_DETAILS_PANEL),source);
			if(this.utilService.isTrue(this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.TASK_DETAILS_PANEL))){
				this.eventBus.fireEvent(EventConstants.TASK_INSTANCE_DETAILS_SIDEBAR_EXPANDED);
			}else{
				this.eventBus.fireEvent(EventConstants.TASK_INSTANCE_DETAILS_SIDEBAR_COLLAPSED);
			}
		}else if(source == INSTANCE_DETAILS_CONSTANTS.CASE_DETAILS_PANEL){
			//updating local cache
			this.setDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.CASE_DETAILS_PANEL,!this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.CASE_DETAILS_PANEL));
			//updating user preferences
			this.updateSideBarPreferences(this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.CASE_DETAILS_PANEL),'expandCaseDetails','case');
			//updating modal dialog width
			this.updateModalWidth(this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.CASE_DETAILS_PANEL),source);
			if(this.utilService.isTrue(this.getDetailsPanelExpandState(INSTANCE_DETAILS_CONSTANTS.CASE_DETAILS_PANEL))){
				this.eventBus.fireEvent(EventConstants.CASE_INSTANCE_DETAILS_SIDEBAR_EXPANDED);
			}else{
				this.eventBus.fireEvent(EventConstants.CASE_INSTANCE_DETAILS_SIDEBAR_COLLAPSED);
			}
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","toggleInstanceModal()"));
	},
	
	updateModalWidth : function(state,source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateModalWidth()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "state").replace("{1}",JSON.stringify(state)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		
		var sourceModal;
		var sourceModalDialog;
		if(source == INSTANCE_DETAILS_CONSTANTS.PROCESS_DETAILS_PANEL){
			sourceModal = "processDetailDashboardModal";
			sourceModalDialog = "processDetailDashboardModalDialog";
		}else if(source == INSTANCE_DETAILS_CONSTANTS.TASK_DETAILS_PANEL){
			sourceModal = "taskDetailDashboardModal";
			sourceModalDialog = "taskDetailDashboardModalDialog";
		}else if(source == INSTANCE_DETAILS_CONSTANTS.CASE_DETAILS_PANEL){
			sourceModal = "caseDetailDashboardModal";
			sourceModalDialog = "caseDetailDashboardModalDialog";
		}
		
		var sourceModalHolder = jQuery("."+sourceModal);
		if(state){
			if(!sourceModalHolder.hasClass("instance-details-full-width")){
				sourceModalHolder.addClass("instance-details-full-width");
			}
			if(!sourceModalHolder.find(".modal-dialog.modal-lg").hasClass("modal-dialog-full-width")){
				sourceModalHolder.find(".modal-dialog.modal-lg").addClass("modal-dialog-full-width");
			}
		}else{
			sourceModalHolder.removeClass("instance-details-full-width");
			sourceModalHolder.find(".modal-dialog.modal-lg").removeClass("modal-dialog-full-width");
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateModalWidth()"));
   },
   
   getDetailsPanelExpandState : function(source){
	   this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","getDetailsPanelExpandState()"));
	   this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		if(source == INSTANCE_DETAILS_CONSTANTS.PROCESS_DETAILS_PANEL){
			return this.isProcessDetailsExpanded;
		}else if(source == INSTANCE_DETAILS_CONSTANTS.TASK_DETAILS_PANEL){
			return this.isTaskDetailsExpanded;
		}else if(source == INSTANCE_DETAILS_CONSTANTS.CASE_DETAILS_PANEL){
			return this.isCaseDetailsExpanded;
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getDetailsPanelExpandState()"));
	},
	
	setDetailsPanelExpandState : function(source,state){
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","setDetailsPanelExpandState()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "state").replace("{1}",JSON.stringify(state)));
		
		if(source == INSTANCE_DETAILS_CONSTANTS.PROCESS_DETAILS_PANEL){
			this.isProcessDetailsExpanded = state;
		}else if(source == INSTANCE_DETAILS_CONSTANTS.TASK_DETAILS_PANEL){
			this.isTaskDetailsExpanded = state;
		}else if(source == INSTANCE_DETAILS_CONSTANTS.CASE_DETAILS_PANEL){
			this.isCaseDetailsExpanded = state;
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","setDetailsPanelExpandState()"));
	},
	
	updateSideBarPreferences : function(preferenceValue, preferenceName, sourceType){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","updateSideBarPreferences()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "preferenceName").replace("{1}",JSON.stringify(preferenceName)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "preferenceValue").replace("{1}",JSON.stringify(preferenceValue)));
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","updateSideBarPreferences()"));
		
		var sideBarIcons = JSON.parse(this.sharedService.getUserPreferenceByName('SideBarIcons'));
		sideBarIcons[sourceType][preferenceName] = preferenceValue; 
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "preferenceName").replace("{1}",JSON.stringify(sideBarIcons)));
		this.rootService.updateUserPreference('SideBarIcons',JSON.stringify(sideBarIcons),false);
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "sourceType").replace("{1}",JSON.stringify(sourceType)));
	},
	
	createNewCollaborationTask : function(taskId,source){

		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","createNewCollaborationTask()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));

		var _this = this;
		var _source = source;

		this.setAllowedCollaborationTasks(""); // clear the allowed collboration field before fetching new
		this.logger.debug(LOGGER_CONSTANTS.INVOKE_REST.replace("{0}", REST_URLS.ALLOWED_COLLABORATION_TASKS.url));
		
		this.restClient.invoke(REST_URLS.ALLOWED_COLLABORATION_TASKS, function(response,status, headers, config,scope) {
			_this.logger.debug(LOGGER_CONSTANTS.REST_SUCCESS_CALLBACK.replace("{0}", REST_URLS.ALLOWED_COLLABORATION_TASKS.url).replace("{1}", JSON.stringify(response)));
			_this.setAllowedCollaborationTasks(response.allowedCollaborationTasks);
			_this.parentTaskId= taskId;

			_this.partialsLoaderService.launchCreateCollaborationModal();
			
			/**
			 * Instantiate the payload for the collaboration modal instance.
			 */
			if(!_this.partialsLoaderService.createCollaborationModalInstance.payload){
				_this.partialsLoaderService.createCollaborationModalInstance.payload = {};
			}
			
			/**
			 * Initialize the parentTaskID.
			 */
			_this.partialsLoaderService.createCollaborationModalInstance.payload.parentTaskID = taskId;
			_this.partialsLoaderService.createCollaborationModalInstance.payload.source = _source;
			
			}, function(error) {
				_this.logger.debug(LOGGER_CONSTANTS.REST_ERROR_CALLBACK.replace("{0}", REST_URLS.ALLOWED_COLLABORATION_TASKS.url).replace("{1}", JSON.stringify(error)));
				jQuery(".loader-img").hide();
				_this.partialsLoaderService.launchAlertBox(error);
			}, null, null,null, taskId);
		
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","createNewCollaborationTask()"));
	},
	
	launchPeoplePickerForCollaborationTask : function(taskId){
		
	   if(this.utilService.isTrue(this.sharedService.getUserPreferenceByName(PREFERENCE_CONSTANTS.DISABLE_PEOPLE_PICKER_CLASSIC_VIEW))){
			this.eventBus.fireEvent(EventConstants.LAUNCH_BC_PEOPLE_PICKER_FOR_COLLABORATION,{"taskId":taskId});
	   }else{
		   if(CAF.model("jsf:defaultForm:peoplePickerDialog") == null){
				this.includePeoplePicker(this.createCollaborationIncludeSuccessCallback,PARAM_CONSTANTS.EMPTY,this.rootScope,taskId,this);
			}else{
				this.createCollaborationIncludeSuccessCallback(taskId,this);
			}
	   }
	},
	
	createCollaborationIncludeSuccessCallback : function(taskId,context){
		context.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","createCollaborationIncludeSuccessCallback()"));
		context.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "taskId").replace("{1}",JSON.stringify(taskId)));
		
		CAF.model("jsf:defaultForm:peoplePickerDialog").element.setAttribute("taskId",taskId);
		CAF.model("jsf:resetForm:peoplePickerClean").go();
		CAF.model("jsf:defaultForm:peoplePickerDialog")['toggle']();
		context.collaborationAssignToApplyCallback(context);
		context.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","createCollaborationIncludeSuccessCallback()"));
	},
	
	launchCreateGroupTaskModal : function(payload,fromTaskTypePanel,uuid,scope){ // To support the backward compatability 
		this.partialsLoaderService.launchTODOTaskModalInstance(payload,fromTaskTypePanel,uuid); // uuid is for future reference but it's not used now.
	},
	
	showNoData : function (panel, message){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","showNoData()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "panel").replace("{1}",JSON.stringify(panel)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "message").replace("{1}",JSON.stringify(message)));
		
	   if(typeof message=="undefined"){
		   this.noDataMesssage[panel] =  MessageConstants.NO_DATA_AVAILABLE;
	   }else{
		   this.noDataMesssage[panel] =  message;
	   }
	   this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","showNoData()"));
	},
	
	refreshDetailsPage : function(source){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","refreshDetailsPage()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		
		if(source == WORKSTREAM_TYPE_CONSTANT.PROCESS_TYPE){
			this.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.LOAD_PROCES_DETAIL_DASHBOARD).replace("{1}",JSON.stringify(this.detailsPayload[WORKSTREAM_TYPE_CONSTANT.PROCESS_TYPE])));
			this.eventBus.fireEvent(EventConstants.LOAD_PROCES_DETAIL_DASHBOARD,this.detailsPayload[WORKSTREAM_TYPE_CONSTANT.PROCESS_TYPE]);
		}else if(source == WORKSTREAM_TYPE_CONSTANT.TASK_TYPE){
			this.logger.debug(LOGGER_CONSTANTS.EVENT_FIRED_WITH_PAYLOAD.replace("{0}", EventConstants.LOAD_TASK_DETAIL_DASHBOARD).replace("{1}",JSON.stringify(this.detailsPayload[WORKSTREAM_TYPE_CONSTANT.TASK_TYPE])));
			this.eventBus.fireEvent(EventConstants.LOAD_TASK_DETAIL_DASHBOARD,this.detailsPayload[WORKSTREAM_TYPE_CONSTANT.TASK_TYPE]);
		}else if (source == WORKSTREAM_TYPE_CONSTANT.CASE_TYPE){
			// place holder for case
			this.eventBus.fireEvent(EventConstants.LOAD_CASE_DETAIL_DASHBOARD,this.detailsPayload[WORKSTREAM_TYPE_CONSTANT.CASE_TYPE]);
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","refreshDetailsPage()"));
	},
	
	disableModalFocusin : function(){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","disableModalFocusin()"));
		jQuery('#taskDetailDashboardModal').on('shown.bs.modal', function() {
			jQuery(document).off('focusin.modal');
		});
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","disableModalFocusin()"));
	},
	
	resolvePermissionsForTaskActions : function(permission, scope, status, source,executeCallback){
		this.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}","resolvePermissionsForTaskActions()"));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "permission").replace("{1}",JSON.stringify(permission)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "status").replace("{1}",JSON.stringify(status)));
		this.logger.debug(LOGGER_CONSTANTS.VARIABLE.replace("{0}", "source").replace("{1}",JSON.stringify(source)));
		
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
		scope.createGroupTaskPermission = true;

		scope.setStatusPermission = true;
		
		if(permission.delegate){
			scope.delegatePermission = true;
			scope.removeDelegatePermission = true;
		}
		if (permission["delete"]) {
			scope.deletePermission = true;
		}
		
		if(status == "Completed" || status == "completed"){
			scope.createGroupTaskPermission = false;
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
				&& status == 'new') {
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
		
		if(executeCallback){
			executeCallback();
		}
		this.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","resolvePermissionsForTaskActions()"));
	},
	
});


/**
 * Gadget Service Provider
 * 
 */

(function() {

	var GadgetServiceProvider = Classes.extend({

		instance : new GadgetService(),
		
		/**
    	 * Initialize and configure Gadget Service
    	 * @return GadgettService
     	*/ 
		$get : ['RestServiceProvider','EventBus','$rootScope','RootService','UtilService','$compile','SharedService','$log','PartialsLoaderService',
				'PeoplePickerService','AppspaceUtilityService','ListManagementUtilService',
				function(restClient,eventBus,rootScope,rootService,utilService,$compile,SharedService,$log,PartialsLoaderService,PeoplePickerService,
						AppspaceUtilityService,ListManagementUtilService) {
			this.instance.restClient = restClient;
			this.instance.rootScope=rootScope;
			this.instance.eventBus = eventBus;
			this.instance.rootService = rootService;
			this.instance.utilService = utilService;
			this.instance.$compile = $compile;
			this.instance.sharedService = SharedService;
			this.instance.$log = $log;
			this.instance.partialsLoaderService = PartialsLoaderService;
			this.instance.peoplePickerService = PeoplePickerService;
			this.instance.appspaceUtilityService = AppspaceUtilityService;
			this.instance.listManagementUtilService = ListManagementUtilService;
			this.instance.logger = this.instance.$log.getInstance("GadgetService", this.instance.sharedService.getLogLevel()); 
			return this.instance;
		} ]
	});

	angular.module('BC.GadgetService', []).provider('GadgetService',
			GadgetServiceProvider);
}());
