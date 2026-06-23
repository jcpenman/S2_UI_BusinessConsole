// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var CollaborationController = BaseController.extend({
	
	restClient : null,
	eventBus:null,	
	socket:null,
	/**
	 * Initialize Create Collaboration Controller
	 * 
	 * @param $scope: current controller scope
	 * @param RestServiceProvider: provider for all REST based invocations
	 * @param EventBus: GlobalEventBus
	 */
	init : function(scope, RestServiceProvider,EventBus,log,$timeout,GadgetService,LocalizationService,PartialsLoaderService,PeoplePickerService,UtilService) {
		this.$scope = scope;
		this._super(scope,EventBus);
		this.restClient = RestServiceProvider;
		this.eventBus=EventBus;
		this.$scope.gadgetService = GadgetService;
		this.$scope.partialsLoaderService = PartialsLoaderService;
		this.$scope.peoplePickerService = PeoplePickerService;
		this.$scope.utilService = UtilService;
		this.$scope.timeout=$timeout;
		this.$scope.restClient = this.restClient;

		this.$scope.initOrClearCollaborationDialog();
		
		this.$scope.peoplePickerTemplateURL = "/socialBPMCommon/pages/base/peoplePickerPartials.html";
		
		this.$scope.$on("localizeResourcesUpdated", function(event,object){
			scope.i18n = LocalizationService.dictionary;
		});
		
		if(LocalizationService.dictionary){
			scope.i18n = LocalizationService.dictionary;
		}
	},
	
	defineListeners:function(){
		this._super();
		this.eventBus.addEventListener(EventConstants.LAUNCH_BC_PEOPLE_PICKER_FOR_COLLABORATION,this._handleEvents.bind(this));
	},
	
	destroy : function(event) {
		this.eventBus.removeEventListener(EventConstants.LAUNCH_BC_PEOPLE_PICKER_FOR_COLLABORATION,this._handleEvents.bind(this));
	},

	_handleEvents:function(eventType,payload,context){
		var _this = this;
		switch(eventType){
	   		case EventConstants.LAUNCH_BC_PEOPLE_PICKER_FOR_COLLABORATION:
	   			this.$scope.peoplePickerService.launchBCPeoplePicker(this.$scope.peoplePickerTemplateURL,payload.taskId,this.$scope.peoplePickerService.PEOPLE_PICKER_TYPE_CONSTANT.CALLBACK,this.$scope,"",function(list){
	   				_this.$scope.childTask.assignTo = list;
	   			});
	   			break;
		}
	},
	
	defineScope : function() {
		var _this = this;
		this.$scope.instance = "CollaborationController";
		
		/**
		 * Close the colloboration modal. If it's altered/modified ask for the confirmation
		 */
		this.$scope.closeCollaborationTask = function(){
			
			if(_this.$scope.isCollaborationModified() == true){
				var dialogMessage = MessageConstants.DIALOG_CLOSE_WARNING;
				_this.$scope.partialsLoaderService.launchConfirmDialog(dialogMessage,function(){
				_this.$scope.partialsLoaderService.closeCreateCollaborationModal();
				});
			}else{
				_this.$scope.partialsLoaderService.closeCreateCollaborationModal();
			}
		};
		
		/**
		 * Helper method to check whether modal dialog is modified or not.
		 */
		this.$scope.isCollaborationModified = function(){
			if(!_this.$scope.gadgetService.utilService.isEmpty(_this.$scope.childTask.name) ||
					!_this.$scope.gadgetService.utilService.isEmpty(_this.$scope.childTask.description) || 
					_this.$scope.gadgetService.utilService.isEmpty(_this.$scope.childTask.priority) ||
					!_this.$scope.gadgetService.utilService.isEmpty(_this.$scope.childTask.expireDate) ||
					!_this.$scope.gadgetService.utilService.isEmpty(_this.$scope.childTask.taskScheduleDate) ||
					_this.$scope.gadgetService.utilService.isTrue(_this.$scope.childTask.isMandatory) ||
					_this.$scope.gadgetService.utilService.isFalse(_this.$scope.childTask.queueTaskImmediate) ||
					!_this.$scope.gadgetService.utilService.isEmpty(_this.$scope.childTask.assignTo) ||
					!_this.$scope.gadgetService.utilService.isEmpty(_this.$scope.childTask.taskTypeId)){
				return true;
			}
			return false;
		};
		
		this.$scope.initOrClearCollaborationDialog = function(){
			
			_this.$scope.childTask ={};
			_this.$scope.childTask.name ="";
			_this.$scope.childTask.description ="";
			_this.$scope.childTask.priority = "0";
			_this.$scope.childTask.expireDate ="";
			_this.$scope.childTask.taskScheduleDate="";
			
			_this.$scope.childTask.isMandatory= false;
			_this.$scope.childTask.queueTaskImmediate= true;
			_this.$scope.childTask.assignTo="";
			_this.$scope.childTask.taskTypeId="";
			_this.$scope.childTask.parentTaskId = "";
		};
		
		/**
		 * Create a child task instance
		 */
		this.$scope.createChildTask=function(){
			var childTaskPayload = {};
			
			childTaskPayload.parentTaskId = _this.$scope.partialsLoaderService.createCollaborationModalInstance.payload.parentTaskID;
			childTaskPayload.taskTypeId = _this.$scope.childTask.taskTypeId ? _this.$scope.childTask.taskTypeId : "";
			
			if(_this.$scope.gadgetService.utilService.isEmpty(childTaskPayload.taskTypeId)){
				_this.$scope.gadgetService.partialsLoaderService.launchAlertBox(MessageConstants.COLLABORATION_TASK_TYPE_ALERT);
            	return;
            }
			
			childTaskPayload.name = _this.$scope.childTask.name ? _this.$scope.childTask.name : "";
			childTaskPayload.description = _this.$scope.childTask.description ? _this.$scope.childTask.description: "";
			childTaskPayload.priority =_this.$scope.childTask.priority ? _this.$scope.childTask.priority : null;
			childTaskPayload.expireDate =_this.$scope.childTask.expireDate ? _this.$scope.childTask.expireDate : "";
			
			childTaskPayload.taskScheduleDate = _this.$scope.childTask.taskScheduleDate ? _this.$scope.childTask.taskScheduleDate: "";
			childTaskPayload.queueTaskImmediate = _this.$scope.childTask.queueTaskImmediate ? _this.$scope.childTask.queueTaskImmediate : false;
			childTaskPayload.isMandatory = _this.$scope.childTask.isMandatory ? _this.$scope.childTask.isMandatory : false;
			
			var assignToListStr = _this.$scope.childTask.assignTo;
            var assignToList = new Array();
            
            if(_this.$scope.utilService.getType(assignToListStr) == _this.$scope.utilService.DATATYPE_CONSTANTS.STRING){ // old people picker
            	 assignToListStr.split(",").each(function(elem){
                 	assignToList.push(elem);
                 });
            	 if(assignToListStr!=""){
                 	childTaskPayload.assignTo = assignToList;
                 }
            }else if(_this.$scope.utilService.getType(assignToListStr) == _this.$scope.utilService.DATATYPE_CONSTANTS.ARRAY){ // new people picker
            	childTaskPayload.assignTo = assignToListStr;
            }           
            
           
            
			_this.restClient.invoke(REST_URLS.TASK_CREATE_CHILD_TASK, function(response,status, headers, config,scope) {
				if(response && response.message){
					var childTaskId = response.message;
					_this.eventBus.fireEvent(NotificationConstants.SUCCESS, MessageConstants.SUCCESS_INSTANTTASK_MESSAGE.replace("{0}",childTaskId));
					_this.$scope.addNewCollaborationComment(childTaskId,_this.$scope.partialsLoaderService.createCollaborationModalInstance.payload.source);
					_this.$scope.partialsLoaderService.closeCreateCollaborationModal();
				}
			},function(response,status,headers,config) {
          		  _this.$scope.partialsLoaderService.launchAlertBox(response)
          		  _this.$scope.partialsLoaderService.closeCreateCollaborationModal();
			},"",JSON.stringify(childTaskPayload),_this.$scope);	
		};
		
		/**
		 * Helper metthod to post new comment to the Activity stream once the child task is created successfully.
		 */
		this.$scope.addNewCollaborationComment=function(childTaskId,source){
			var taskId = _this.$scope.partialsLoaderService.createCollaborationModalInstance.payload.parentTaskID;
			var text = MessageConstants.SUCCESS_INSTANTTASK_MESSAGE.replace("{0}",childTaskId);						
			var taskComment = {};
			taskComment.taskId=taskId;
			taskComment.text=text;
			
			_this.restClient.invoke(REST_URLS.TASK_COMMENTS_POST,function(response,status, headers, config,scope){
				_this.eventBus.fireEvent(EventConstants.COLLABORATION_TASK_CREATED,taskId,source);
			},function(error) {
				_this.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  + REST_URLS.TASK_COMMENTS_POST.url,"source":_this.$scope.instance});
			},"",JSON.stringify(taskComment),_this.$scope,"");
			
		};
		
	}	
 });
CollaborationController.$inject = [ '$scope', 'RestServiceProvider','EventBus','$log','$timeout','GadgetService','LocalizationService','PartialsLoaderService','PeoplePickerService','UtilService'];
