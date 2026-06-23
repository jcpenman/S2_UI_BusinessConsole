
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var PartialsLoaderService = Classes.extend({
	
	emailModalInstance : new Object(),
	
	confirmDialogModalInstance : new Object(),
	
	createCollaborationModalInstance : new Object(),
	
	alertModalInstance : new Object(),
	
	toDOTaskModalInstance : new Object(),
	
	toDoTaskSaveModalInstance : new Object(),
	
	taskDetailsModalInstance : new Object(),
	
	taskDetailsCustomizationModalInstance : new Object(),
	
	startTaskPageCustomizationModalInstance : new Object(),
	
	processDetailsModalInstance : new Object(),
	
	startTaskPageModalInstance : new Object(),
	
	processDetailsCustomizationModalInstance : new Object(),
	
	taskInstanceCustomizationModalInstance : new Object(),
	
	caseDetailsModalInstance : new Object(),
	
	caseDetailsCustomizationModalInstance : new Object(),
	
	caseInstanceCustomizationModalInstance : new Object(),
	
	caseAssignToUserModalInstance : new Object(),
	
	caseCompleteActivityModalInstance : new Object(),
	
	resetLandingPageModalInstance : new Object(),
	
	scheduleDelegationModalInstance : new Object(),

	clmConfigureColumnModalInstance : new Object(),
	
	userTimeoutModalInstance : new Object(),

	
	
	/**
	 * Launch the email Dialog
	 */
	loadEmailDialog : function(toIDs,taskId,taskName){
		
		var subject = "";
		var payload = {"toIDs":toIDs,"message":"","subject":subject}

		if((!taskId || taskId=="") && (!taskName || taskName =="")){
			payload.subject = subject;
		}
		else{
			if(!taskName){
				subject = taskId;
			}else{
				subject = taskName+"\\"+taskId;
			}
		}
		
		payload.subject = subject;

		this.closeEmailModal();
		this.emailModalInstance = this.$uibModal.open({
            templateUrl: '/socialBPMCommon/pages/partials/email.xhtml',
            backdrop: 'static',
            keyboard : false,
            size: 'lg'
         });

		this.emailModalInstance.payload = payload;
		jQuery(document).off('focusin.modal');
		
	},

	/**
	 * Close the Email Dialog
	 */
	closeEmailModal : function(){
		if(this.emailModalInstance && this.emailModalInstance.close){
			this.emailModalInstance.close();
			this.emailModalInstance ={};
		}
	},
	

	/**
	 * Launch the confirm Dialog
	 */
	launchConfirmDialog : function(dialogMessage,okClickCallback,cancelClickCallback,params,context){
		
		this.closeConfirmDialog();
		this.confirmDialogModalInstance = this.$uibModal.open({
            templateUrl: '/socialBPMCommon/pages/partials/confirm-dialog.xhtml',
            backdrop: 'static',
            keyboard : false,
            size: 'md',
            windowClass:'confirm-modal-style',
         });
		
		this.confirmDialogModalInstance.okClickCallback = okClickCallback;
		this.confirmDialogModalInstance.cancelClickCallback = cancelClickCallback;
		this.confirmDialogModalInstance.params = params;
		this.confirmDialogModalInstance.dialogMessage = dialogMessage
		this.confirmDialogModalInstance.context = context;
		
	},	
	

	/**
	 * Close the confirmation dialog box;
	 */
	closeConfirmDialog : function(fireCancelCallback){
		if(this.confirmDialogModalInstance && this.confirmDialogModalInstance.close){
			if(fireCancelCallback && this.confirmDialogModalInstance.cancelClickCallback){
				this.confirmDialogModalInstance.cancelClickCallback(this.confirmDialogModalInstance.params)
			}
			this.confirmDialogModalInstance.close();
			this.confirmDialogModalInstance= {};
		}
	},
	
	/**
	 * Launch the collaboration modal
	 */
	launchCreateCollaborationModal : function(taskId,source){
		this.closeCreateCollaborationModal();
		this.createCollaborationModalInstance = this.$uibModal.open({
            templateUrl: '/socialBPMCommon/pages/partials/create-collaboration.xhtml',
            backdrop: 'static',
            keyboard : false,
            size: 'lg',
         });
	},
	
	/**
	 * Close the collaboration modal
	 */
	closeCreateCollaborationModal : function(){
		if(this.createCollaborationModalInstance && this.createCollaborationModalInstance.close){
			this.createCollaborationModalInstance.close();
			this.createCollaborationModalInstance = {};
		}
	},
	
	/**
	 * Launch the alert box.
	 */
	launchAlertBox : function(alertMessage,OkCallback,params){
		this.closeAlertBox();
		this.alertModalInstance = this.$uibModal.open({
            templateUrl: '/socialBPMCommon/pages/partials/alert-box.xhtml',
            backdrop: 'static',
            keyboard : false,
            size: 'md',
         });
		
		if(!this.alertModalInstance.payload){
			this.alertModalInstance.payload = {};
		}
		
		this.alertModalInstance.payload.errorMessage = alertMessage;
		this.alertModalInstance.payload.OkCallback = OkCallback;
		this.alertModalInstance.payload.params = params;
	},
	
	/**
	 * Close the alert box.
	 */
	closeAlertBox : function(){
		if(this.alertModalInstance && this.alertModalInstance.close){
			this.alertModalInstance.close();
			this.alertModalInstance.dismiss();	// fix for SBP-3873 (4)
			this.alertModalInstance = {};
		}
	},
	
	
	/**
	 * Launch the To-Do Task
	 */
	launchTODOTaskModalInstance : function(payload,fromTaskTypePanel,uuid){
		this.closeTodoModal();
		this.toDOTaskModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/group-task.xhtml',
			backdrop : 'static',
			keyboard : false,
			size : 'dialog-width-90', // customized it to, refer base.css under common project.
		});
		this.toDOTaskModalInstance.payload = payload;
		this.toDOTaskModalInstance.fromTaskTypePanel = fromTaskTypePanel;
		this.toDOTaskModalInstance.uuid = uuid;
	},
	
	/**
	 * Close the To-Do Modal
	 */
	
	closeTodoModal : function(){
		if(this.toDOTaskModalInstance && this.toDOTaskModalInstance.close){
			this.toDOTaskModalInstance.close();
			this.toDOTaskModalInstance = {};
		}
	},
	
	/**
	 * Launch To-Do Task Save modal
	 */
	launchToDoTaskSaveModalInstance : function(taskInfo){
		this.closeToDoTaskSaveModal();
		this.toDoTaskSaveModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/toDo-task-save.xhtml',
			backdrop : 'static',
			keyboard : false,
			size : 'md',
		});
		this.toDoTaskSaveModalInstance.taskInfo = taskInfo;
	},
	
	/**
	 * Close the To-Do Task Save modal
	 */
	closeToDoTaskSaveModal : function(){
		if(this.toDoTaskSaveModalInstance && this.toDoTaskSaveModalInstance.close){
			this.toDoTaskSaveModalInstance.close();
			this.toDoTaskSaveModalInstance = {};
		}
	},
	
	/**
	 * Launch the task details modal.
	 */
	launchTaskDetailsModal : function(payload){
		//Close the existing modal, if any.
		this.closeTaskDetailsModal();
		this.taskDetailsModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/task-details-dashboard.xhtml',
			backdrop : 'static',
			keyboard : false,
			size : 'lg',
			windowClass:'taskDetailModal task-details-mw-TLM taskDetailDashboardModal taskDetailUIBModal',
		});  
		jQuery(document).off('focusin.modal');
		this.taskDetailsModalInstance.payload = payload;
	},
	
	/**
	 * Close the taskDetails modal.
	 */
	closeTaskDetailsModal : function(){
		if(this.taskDetailsModalInstance && this.taskDetailsModalInstance.close){
			this.taskDetailsModalInstance.close();
			this.taskDetailsModalInstance = {};
			this.eventBus.fireEvent("REFRESH_TASK_INBOX",{});
		}
	},
	
	
	/**
	 * Launch the task details customization modal.
	 */
	launchTaskDetailsCustomizationModal : function(payload){
		this.closeTaskDetailsCustomizationModal();
		this.taskDetailsCustomizationModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/task-details-customization.xhtml',
			backdrop : 'static',
			keyboard : false,
			size : 'lg',
			windowClass:'taskDetailModal task-details-mw-TLM instance-details-full-width taskDetailUIBModal',
		});
		this.taskDetailsCustomizationModalInstance.payload = payload;
	},
	
	/**
	 * Close the taskDetailsCustomization modal.
	 */
	closeTaskDetailsCustomizationModal : function(){
		if(this.taskDetailsCustomizationModalInstance && this.taskDetailsCustomizationModalInstance.close){
			this.taskDetailsCustomizationModalInstance.close();
			this.taskDetailsCustomizationModalInstance = {};
		}
	},
	
	/**
	 * Launch the start task page customization modal.
	 */
	launchStartTaskCustomizationModal : function(payload){
		this.closeStartTaskPageCustomizationModal();
		this.startTaskPageCustomizationModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/start-task-page-customization.xhtml',
			backdrop : 'static',
			keyboard : false,
			size : 'lg',
			//windowClass:'taskDetailModal task-details-mw-TLM instance-details-full-width taskDetailUIBModal',
		});
		this.startTaskPageCustomizationModalInstance.payload = payload;
	},
	
	/**
	 * Close the taskDetailsCustomization modal.
	 */
	closeStartTaskPageCustomizationModal : function(){
		if(this.startTaskPageCustomizationModalInstance && this.startTaskPageCustomizationModalInstance.close){
			this.startTaskPageCustomizationModalInstance.close();
			this.startTaskPageCustomizationModalInstance = {};
		}
	},
	
	/**
	 * Launch the start task page modal.
	 */
	launchStartTaskModal : function(payload){
		this.closeStartTaskModal();
		this.startTaskPageModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/start-task-dashboard.xhtml',
			backdrop : 'static',
			keyboard : false,
			size : 'lg',
			//windowClass:'taskDetailModal task-details-mw-TLM instance-details-full-width taskDetailUIBModal',
		});
		this.startTaskPageModalInstance.payload = payload;
	},
	
	/**
	 * Close the taskDetailsCustomization modal.
	 */
	closeStartTaskModal : function(){
		if(this.startTaskPageModalInstance && this.startTaskPageModalInstance.close){
			this.startTaskPageModalInstance.close();
			this.startTaskPageModalInstance = {};
		}
	},	
	
	/**
	 * Launch the process details modal.
	 */
	launchProcessDetailsModal : function(payload){
		this.closeProcessDetailsModal(); //Close the existing modal, if any.
		this.processDetailsModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/process-details-dashboard.xhtml',
			backdrop : 'static',
			keyboard : false,
			size : 'lg',
			windowClass:'taskDetailModal task-details-mw-TLM processDetailDashboardModal taskDetailUIBModal',
		});  
		this.processDetailsModalInstance.payload = payload;
	},
	
	/**
	 * Close the processDetailsCustomization modal.
	 */
	closeProcessDetailsModal : function(){
		if(this.processDetailsModalInstance && this.processDetailsModalInstance.close){
			this.processDetailsModalInstance.close();
			this.processDetailsModalInstance = {};
		}
	},
	
	/**
	 * Launch the case details modal.
	 */
	launchCaseDetailsModal : function(payload){
		this.closeCaseDetailsModal(); //Close the existing modal, if any.
		this.caseDetailsModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/case-details-dashboard.xhtml',
			backdrop : 'static',
			keyboard : false,
			size : 'lg',
			windowClass:'taskDetailModal task-details-mw-TLM caseDetailDashboardModal taskDetailUIBModal caseDetailsModalStyle',
		});
		jQuery(document).off('focusin.modal');
		this.caseDetailsModalInstance.payload = payload;
	},
	
	/**
	 * Close the caseDetailsCustomization modal.
	 */
	closeCaseDetailsModal : function(){
		if(this.caseDetailsModalInstance && this.caseDetailsModalInstance.close){
			this.caseDetailsModalInstance.close();
			this.caseDetailsModalInstance = {};
		}
	},
	
	/**
	 * Launch the case details customization modal.
	 */
	launchCaseDetailsCustomizationModal : function(payload){
		this.closeCaseDetailsCustomizationModal();
		this.caseDetailsCustomizationModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/case-details-customization.xhtml',
			backdrop : 'static',
			keyboard : false,
			size : 'lg',
			windowClass:'taskDetailModal task-details-mw-TLM instance-details-full-width taskDetailUIBModal',
		});
		this.caseDetailsCustomizationModalInstance.payload = payload;
	},
	
	/**
	 * Close the processDetailsCustomization modal.
	 */
	closeCaseDetailsCustomizationModal : function(){
		if(this.caseDetailsCustomizationModalInstance && this.caseDetailsCustomizationModalInstance.close){
			this.caseDetailsCustomizationModalInstance.close();
			this.caseDetailsCustomizationModalInstance = {};
		}
	},
	
	/**
	 * Launch the process details customization modal.
	 */
	launchProcessDetailsCustomizationModal : function(payload){
		this.closeProcessDetailsCustomizationModal();
		this.processDetailsCustomizationModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/process-details-customization.xhtml',
			backdrop : 'static',
			keyboard : false,
			size : 'lg',
			windowClass:'taskDetailModal task-details-mw-TLM instance-details-full-width taskDetailUIBModal',
		});
		this.processDetailsCustomizationModalInstance.payload = payload;
	},
	
	/**
	 * Close the processDetailsCustomization modal.
	 */
	closeProcessDetailsCustomizationModal : function(){
		if(this.processDetailsCustomizationModalInstance && this.processDetailsCustomizationModalInstance.close){
			this.processDetailsCustomizationModalInstance.close();
			this.processDetailsCustomizationModalInstance = {};
		}
	},
	
	/**
	 * Launch the task instance customization modal
	 */
	launchTaskInstanceCustomizationModal : function(payload){
		this.closeTaskInstanceCustomizationModal();
		this.taskInstanceCustomizationModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/task-instance-customization-modal.xhtml',
			backdrop : 'static',
			keyboard : false,
			size : 'lg',
			windowClass:'taskDetailModal',
		});
		this.taskInstanceCustomizationModalInstance.payload = payload;
	},
	
	/**
	 * Close the task instance customization modal
	 */
	closeTaskInstanceCustomizationModal : function(){
		if(this.taskInstanceCustomizationModalInstance && this.taskInstanceCustomizationModalInstance.close){
			this.taskInstanceCustomizationModalInstance.close();
			this.taskInstanceCustomizationModalInstance= {};
		}
	},
	
	/**
	 * Launch the case instance customization modal
	 */
	launchCaseInstanceCustomizationModal : function(payload){
		this.closeCaseInstanceCustomizationModal();
		this.caseInstanceCustomizationModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/case-instance-customization-modal.xhtml',
			backdrop : 'static',
			keyboard : false,
			size : 'lg',
			windowClass:'taskDetailModal',
		});
		this.caseInstanceCustomizationModalInstance.payload = payload;
	},
	
	/**
	 * Close the case instance customization modal
	 */
	closeCaseInstanceCustomizationModal : function(){
		if(this.caseInstanceCustomizationModalInstance && this.caseInstanceCustomizationModalInstance.close){
			this.caseInstanceCustomizationModalInstance.close();
			this.caseInstanceCustomizationModalInstance= {};
		}
	},
	
	/**
	 * Launch the case assign to user modal
	 */
	launchCaseAssignToUserModalInstance : function(controllerScope, payload){
		controllerScope.assignToSearchtext="";//sbp-2790
		this.closeCaseAssignToUserModalInstance();
		this.caseAssignToUserModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/case-assignto-user.xhtml',
			scope: controllerScope,
			backdrop : 'static',
			keyboard : false,
			size : 'md',
			windowClass:'',
		});
		jQuery(document).off('focusin.modal');
		this.caseAssignToUserModalInstance.payload = payload;
	},
	
	/**
	 * Close the case assign to user modal
	 */
	closeCaseAssignToUserModalInstance : function(){
		if(this.caseAssignToUserModalInstance && this.caseAssignToUserModalInstance.close){
			this.caseAssignToUserModalInstance.close();
			this.caseAssignToUserModalInstance= {};
		}
	},
	
	/**
	 * Launch the case complete activity modal
	 */
	launchCaseCompleteActivityModal : function(controllerScope, payload){
		this.closeCaseCompleteActivityModal();
		this.caseCompleteActivityModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/case-complete-activity-modal.xhtml',
			scope: controllerScope,
			backdrop : 'static',
			keyboard : false,
			size : 'md',
			windowClass:'',
		});
		jQuery(document).off('focusin.modal');
		this.caseCompleteActivityModalInstance.payload = payload;
	},
	
	/**
	 * Close the case assign to user modal
	 */
	closeCaseCompleteActivityModal : function(){
		if(this.caseCompleteActivityModalInstance && this.caseCompleteActivityModalInstance.close){
			this.caseCompleteActivityModalInstance.close();
			this.caseCompleteActivityModalInstance= {};
		}
	},
	
	handleDetailsModalHeight : function(){
		var windowHeight = jQuery(window).height();
		var modalHeight = windowHeight-100;
		jQuery('.taskDetailModal').find(".modal-body").height(modalHeight);
	},
	
	getActivityDetailsModalHeight : function(){
		var windowHeight = jQuery(window).height();
		var modalHeight = windowHeight-100;
		return modalHeight;
	},
	
	launchResetLandingPageModal : function(controllerScope){
		this.closeResetLandingPageModal();
		this.resetLandingPageModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/resetLandingPage.xhtml',
			scope: controllerScope,
			backdrop : 'static',
			keyboard : false,
			size : 'lg',
		});
	},
	
	closeResetLandingPageModal : function(){
		if(this.resetLandingPageModalInstance && this.resetLandingPageModalInstance.close){
			this.resetLandingPageModalInstance.close();
			this.resetLandingPageModalInstance = {};
		}
	},
	
	launchScheduleDelegationModalInstance : function(taskTypeID, source){
		this.closeScheduleDelegationModalInstance();
		this.scheduleDelegationModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/schedule-delegation.xhtml',
			backdrop : 'static',
			keyboard : false,
			size : 'lg',
		});
		this.scheduleDelegationModalInstance.taskTypeID = taskTypeID;
		this.scheduleDelegationModalInstance.source = source;
	}, 

	launchCaseConfigureColumns : function(controllerScope){
		this.closeCaseConfigureColumnModal();
		this.clmConfigureColumnModalInstance = this.$uibModal.open({
			templateUrl : '/socialBPMCommon/pages/partials/case-configure-column.xhtml',
			scope: controllerScope,
			backdrop : true,
			keyboard : true,
			windowClass : 'clm-configure-columns-modal',
			size : 'md',
		});
	},
	
	closeScheduleDelegationModalInstance : function(){
		if(this.scheduleDelegationModalInstance && this.scheduleDelegationModalInstance.close){
			this.scheduleDelegationModalInstance.close();
			this.scheduleDelegationModalInstance = {};
		}
	},
	
	closeCaseConfigureColumnModal : function(){
		if(this.clmConfigureColumnModalInstance && this.clmConfigureColumnModalInstance.close){
			this.clmConfigureColumnModalInstance.close();
			this.clmConfigureColumnModalInstance = {};
		}
	},
	
	launchUserTimeoutModal : function(countdown,OkCallback,params){
		this.closeUserTimeoutModal();
		this.userTimeoutModalInstance = this.$uibModal.open({
            templateUrl: '/socialBPMCommon/pages/partials/userTimeout.xhtml',
            backdrop: 'static',
            keyboard : false,
            size: 'md',
         });
		
		if(!this.userTimeoutModalInstance.payload){
			this.userTimeoutModalInstance.payload = {};
		}
		
		this.userTimeoutModalInstance.payload.errorMessage = countdown;
		this.userTimeoutModalInstance.payload.OkCallback = OkCallback;
		this.userTimeoutModalInstance.payload.params = params;
	},
	updateUserTimeoutModal : function(countdown){
		
		if(!this.userTimeoutModalInstance.payload){
			this.userTimeoutModalInstance.payload = {};
		}
		this.eventBus.fireEvent("UpdateSessionCountDown",countdown);
	},
	/**
	 * Close the user timeout box.
	 */
	closeUserTimeoutModal : function(){
		if(this.userTimeoutModalInstance && this.userTimeoutModalInstance.close){
			this.userTimeoutModalInstance.close();
			this.userTimeoutModalInstance = {};
			
		}
	},
	
	
});


/**
 * Partials loader Service Provider
 * 
 */

(function() {

	var PartialsLoaderServiceProvider = Classes.extend({

		instance : new PartialsLoaderService(),
		
		/**
    	 * Initialize and configure Partials Loader Service
    	 * @return PartialsLoaderService
     	*/ 
		$get : ['RestServiceProvider','EventBus','$uibModal',function(restClient,eventBus,$uibModal) {
			this.instance.restClient = restClient;
			this.instance.eventBus = eventBus;
			this.instance.$uibModal = $uibModal;
			return this.instance;
		} ]
	});

	angular.module('BC.PartialsLoaderService', []).provider('PartialsLoaderService',
			PartialsLoaderServiceProvider);
}());
