// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var TaskActionsDirective = Classes.extend({

	init : function(scope,element, attrs, controller, log,$compile,permissionService,sharedService,utilService,gadgetService) {
		
		scope.permissionService=permissionService;
		scope.sharedService=sharedService;
		scope.gadgetService = gadgetService;
		
		scope.logger=log.getInstance('TaskActionsDirective',scope.sharedService.getLogLevel());
		scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}",LOGGER_CONSTANTS.METHOD_INIT));
		scope.invokeTaskAction = function(taskId,action,subAction){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "invokeTaskAction"));
			if(!this.scope)
				gadgetService.listManagementUtilService.invokeLMTaskAction(scope,taskId,action,subAction,gadgetService.listManagementUtilService.actionSuccessCallbackListManagement);
			else
				invokeTaskAction(this.scope,taskId,action,subAction,actionSuccessCallback);
			scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","invokeTaskAction"));
		},
		
		scope.getTaskDetailByTaskId = function(taskId,payLoad) {
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getTaskDetailByTaskId"));
			this.restClient.invoke(REST_URLS.TASK_DETAILS, function(response) {						
				var taskDetails = response;
				payLoad.status = taskDetails.status;
				if(taskDetails.delegatedFromList && taskDetails.delegatedFromList.length>0){
					payLoad.isDelegated = true;
				}
				payLoad.name = response.name;
				payLoad.customTaskID = response.customTaskID;
				payLoad.isDelegated = scope.utilService.isDefined(response.delegatedFromList) && scope.utilService.isDefined(response.delegatedToList); 
				scope.eventBus.fireEvent(EventConstants.TASK_TYPE_PERMISSION_LOADED_FOR_TASK_ACTION,payLoad);
			}, function(response,status, headers, config,scope) {
				jQuery(".loader-img").hide();
				if(response == MessageConstants.TASK_ID_NOT_FOUND){
					scope.closeTaskDetails(); 
					scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.TASK_ID_NOT_FOUND,"source":scope.instance});
				}else{
					scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.TASK_DETAILS.url + "/" + taskId,"source":scope.instance});
				}
			}, null, null, null, taskId);
			scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getTaskDetailByTaskId"));
		};
		
		scope.getMenuContent=function(taskId,status,uuid,permission,payload){
			scope.logger.info(LOGGER_CONSTANTS.METHOD_ENTER.replace("{0}", "getMenuContent")+",\tParams: taskId="+taskId+", status="+status+", uuid="+uuid+", permission="+permission+", payload="+payload);
			var source = "TLM_TASKTYPE";
			var taskTypeDefaultId = scope.userPreferences.taskTypeDefaultId;
			
			var defaultColumnValue = (taskTypeDefaultId ==  TASK_ID_DISPLAY_CONSTANT.TASK_NAME  && payload.name.trim().length > 0) ?  payload.name : 
				(taskTypeDefaultId == TASK_ID_DISPLAY_CONSTANT.CUSTOM_ID && payload.customTaskID != undefined && payload.customTaskID.trim().length > 0) ?
						payload.customTaskID : payload.taskId;
			
			if(typeof resolvePermissionsForTaskActions == "function"){
				resolvePermissionsForTaskActions(permission, scope, status, source);
			}else if(scope.gadgetService && scope.gadgetService.resolvePermissionsForTaskActions){
				scope.gadgetService.resolvePermissionsForTaskActions(permission, scope, status, source);
			}
									
			
			var menuContent = "";						
			var inlineMenuStyle = "left:auto !important;right:auto !important;";
			if(payload && payload.source == TLMSourceConstants.GLOBAL_ACTIVITY_STREAM){
				inlineMenuStyle = "";
			}
			
			menuContent += '<ul class="dropdown-menu dropdown-menu-tlm tlm-actions" role="menu" origin="row-tlm-menu" aria-labelledby="dropdownMenu_actions" style="'+inlineMenuStyle+'">';
				menuContent += '<li role="presentation" class="dropdown-header">'+LabelConstants.ACTIONS+'</li>';
				menuContent += '<li role="presentation" class="divider"></li>';
				if(scope.resumePermission){
					menuContent = menuContent + "<li><a href=\"\"	ng-click=\"invokeTaskAction("+taskId+",'resume','',true)\">"+LabelConstants.RESUME+"</a></li>";
				}		
				if(scope.suspendPermission){
					menuContent = menuContent + "<li><a href=\"\"	ng-click=\"invokeTaskAction("+taskId+",'suspend','',true)\">"+LabelConstants.SUSPEND+"</a></li>";
				}
				if(scope.assignPermission){
					menuContent += "<li  data-ng-click=\"assignTask("+taskId+")\"><a href=\"\">"+LabelConstants.ASSIGNTO+"</a></li>";
				}
				if(scope.acceptForPermission){
					menuContent += "<li><a href=\"\" data-ng-click=\"acceptFor("+taskId+")\">"+LabelConstants.ACCEPTFOR+"</a></li>";
					menuContent += "<li><a href=\"\" data-ng-click=\"acceptTaskConfirmDialog("+taskId+")\">"+LabelConstants.ACCEPT+"</a></li>";
				}
				if(scope.resubmitPermission){
					menuContent += "<li><a href=\"\" data-ng-click=\"invokeTaskAction("+taskId+",'resubmit','',true)\">"+LabelConstants.RESUBMIT+"</a></li>";
				}		
				if(scope.setStatusPermission){
					menuContent += '<li class="dropdown-submenu"><a tabindex="-1"   class="setStatus cp" taskId="'+taskId+'">'+LabelConstants.SETSTATUS+'</a>'+
					'<ul class="dropdown-menu" style="left:auto !important;right:auto !important;">';
					if(scope.activePermission){
						menuContent += "<li><a href=\"\" data-ng-click=\"invokeTaskAction("+taskId+",'setStatus','active',true)\">"+LabelConstants.ACTIVE+"</a></li>";
					}
					if(scope.cancelPermission){
						menuContent += "<li><a href=\"\"	data-ng-click=\"invokeTaskAction("+taskId+",'setStatus','cancelled',true)\">"+LabelConstants.CANCELLED+"</a></li>";
					}
					if(scope.completePermission){
						menuContent += "<li><a href=\"\" data-ng-click=\"invokeTaskAction("+taskId+",'setStatus','completed',true)\">"+LabelConstants.COMPLETED+"</a></li>";
					}
					if(scope.errorPermission){
						menuContent +="<li><a href=\"\" data-ng-click=\"invokeTaskAction("+taskId+",'setStatus','error',true)\">"+LabelConstants.ERROR+"</a></li>";
					}
					if(scope.expiredPermission){
						menuContent +="<li><a href=\"\" data-ng-click=\"invokeTaskAction("+taskId+",'setStatus','expired',true)\">"+LabelConstants.EXPIRED+"</a></li>";
					}
					if(scope.suspendPermission){
						menuContent +="<li><a href=\"\" data-ng-click=\"invokeTaskAction("+taskId+",'setStatus','suspended',true)\">"+LabelConstants.SUSPENDED+"</a></li>";
					}
					if(scope.scheduledPermission){
						menuContent +="<li><a href=\"\" data-ng-click=\"invokeTaskAction("+taskId+",'setStatus','scheduled',true)\">"+LabelConstants.SCHEDULED+"</a></li>";
					}
					menuContent +='</ul></li>';
				}
				
				if(scope.deletePermission){
					menuContent += "<li><a href=\"\" data-ng-click=\"invokeTaskAction("+taskId+",'delete')\">"+LabelConstants.DELETE+"</a></li>";
				}
				if(scope.delegatePermission){
					menuContent += "<li><a href=\"\" data-ng-click=\"delegateTask("+taskId+")\">"+LabelConstants.DELEGATE+"</a></li>";
				}
				if(scope.removeDelegatePermission && payload.isDelegated){
					menuContent += "<li><a href=\"\" data-ng-click=\"invokeTaskAction("+taskId+",'removeDelegate','',true)\">"+LabelConstants.REMOVEDELEGATION+"</a></li>";
				}		
				if(scope.createCollaborationPermission){
					menuContent += '<li role="presentation" class="divider"></li>';
					menuContent = menuContent +"<li><a href=\"\" data-ng-click=\"createNewCollaboration("+taskId+")\">"+LabelConstants.CREATEINSTANTTASK+"</a></li>";
				}
				if(scope.permissionService.globalPermissions.createGroupTaskPrivilege && status != "completed") {
					menuContent = menuContent +"<li><a href=\"\" data-ng-click=\"launchCreateGroupTask({'taskId':" +taskId + ",'defaultColumnValue' :'" + defaultColumnValue + "'})\">"+LabelConstants.TODOLIST+"</a></li>";
				}
				
				menuContent += '</ul>';
				menuContent += '</div>    ';
				scope.logger.info(LOGGER_CONSTANTS.METHOD_EXIT.replace("{0}","getMenuContent"));
				return menuContent;
			
			},
					
		this.defineListeners(scope,attrs,element,controller, log,$compile);
	},
	
	/**
	 * Initialize listeners needs to be overrided by the subclass. Don't forget
	 * to call _super() to activate
	 */
	defineListeners : function(scope,attrs,element,controller, log,$compile) {
		scope.$on('$destroy', this.destroy.bind(this));
		scope.eventBus.addEventListener(EventConstants.TASK_TYPE_PERMISSION_LOADED_FOR_TASK_ACTION,function(eventType,payLoad){
			scope.logger.debug(LOGGER_CONSTANTS.EVENT_RECEIVED + " " + EventConstants.TASK_TYPE_PERMISSION_LOADED_FOR_TASK_ACTION);
			if(attrs.uuid==payLoad.uuid){
				var permission = scope.permissionService.getTaskTypePermissions(payLoad.taskTypeId);
				//var actionMenuContent = getTLMActionMenuContent(payLoad.taskId, permission, scope, "active",payLoad.source,false);
				if(!payLoad.status){
					scope.getTaskDetailByTaskId(payLoad.taskId,payLoad);
				}
				else{
					
					if(payLoad.isDelegated){
						scope.removeDelegatePermission = true;
					}
					var actionMenuContent = scope.getMenuContent(payLoad.taskId,payLoad.status,payLoad.uuid,permission,payLoad)	
					//alert(actionMenuContent);
					element.parent().children("ul").remove();
					element.after($compile(actionMenuContent)(scope));
					element.parent().on("click",".dropdown-menu-tlm",function(){
						//alert("clicked");
					})
				}				
			}
		});
		
		
	},

	/**
	 * Use this function to define all scope objects. Give a way to instantaly
	 * view whats available publicly on the scope.
	 */
	defineScope : function() {
		// OVERRIDE
	},

	/**
	 * Triggered when controller is about to be destroyed, clear all remaining
	 * values.
	 */
	destroy : function(event) {
		
	}
});
angular.module('SBPM.taskactions',[])
.directive('taskactions',['$log','$compile','PermissionService','SharedService','UtilService','GadgetService',function ($log,$compile,permissionService,sharedService,utilService,GadgetService) {
	return {
		 restrict: 'E, A, C',
		 link: function ($scope, element, attrs, controller) {
			new TaskActionsDirective($scope,element, attrs, controller,$log,$compile,permissionService,sharedService,utilService,GadgetService);
		 }
	};
}]);
