//Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

/**
 * @author BHTI
 */
var ToDoSaveController = BaseController.extend({

	$scope : null,
	eventBus:null,
	restClient:null,
	

	/**
	 * Initialize Controller
	 *
	 * @param $scope:current controller scope
	 * @param EventBus: Global Event Bus
	 */
	init : function(scope,eventBus,restClient,SharedService,PartialsLoaderService,UtilService) {
		 /*
         * Initialize the BaseController with the $scope, eventBus and restClient object 
         */
		this._super(scope,eventBus,restClient);
		this.$scope.sharedService = SharedService;
		this.$scope.partialsLoaderService = PartialsLoaderService;
		this.$scope.utilService = UtilService;
		
		this.$scope.groupTaskTemplateName ="";
		this.$scope.gtTemplateIsGlobal = "false";
	},
	
	defineListeners:function(){
        this._super();
	},
 
	 destroy : function(event) {
		   
	 },
 
	 _handleEvents:function(eventType,payload,context){
	        
	 },
 
	 defineScope : function() {
	     try{
	    	 var _this = this;
	    	 
	    	 /**
	    	  * Create a new template
	    	  */
	    	 this.$scope.createGroupTaskTemplate = function(){
	    		 if(!_this.$scope.utilService.isEmpty(_this.$scope.groupTaskTemplateName)){
	    			 _this.$scope.removeValidationError();
	    			 var jsonData = {
	    					 groupdbID : "",
	    					 groupName : _this.$scope.groupTaskTemplateName,
	    					 isGlobal : _this.$scope.utilService.isFalse(_this.$scope.gtTemplateIsGlobal) ? false : true,
	    					 taskTemplateEntryList : _this.$scope.partialsLoaderService.toDoTaskSaveModalInstance.taskInfo
	    			 };
	    			 
					_this.$scope.restClient.invoke(REST_URLS.CREATE_GROUPTASK_TEMPLATE,	function(response,status, headers, config,scope) {
		 				_this.$scope.eventBus.fireEvent(NotificationConstants.SUCCESS,MessageConstants.CREATE_TODO_LIST_TEMPLATE_SUCCESS_NOTIFICATION);
		 				_this.$scope.partialsLoaderService.closeToDoTaskSaveModal(); 
		 			}, function(response,status, headers, config) {
		 				_this.$scope.showValidationError(MessageConstants.GROUP_TASK_TEMPLATE_DUPLICATE_NAME_ERROR);
		 			},"",JSON.stringify(jsonData));
	    			 
	    		 }else{
	    			 _this.$scope.showValidationError(VALIDATION_ERR_MSG_CONSTANTS.TEXT_ERR);
	    		 }
	    	 };
	    	 
	    	 /**
	    	  * Cancel the save dialog.
	    	  */
	    	 this.$scope.cancelCreateGroupTaskTemplate = function(){
	    		 _this.$scope.partialsLoaderService.closeToDoTaskSaveModal(); 
	    	 };
	    	 
	    	 
	     }catch(exception){
	  	   console.error("Exception in defineScope block of ToDo Save Dialog Controller: "+exception);
	     }  
	 },
});
ToDoSaveController.$inject = [ '$scope','EventBus','RestServiceProvider','SharedService','PartialsLoaderService','UtilService'];