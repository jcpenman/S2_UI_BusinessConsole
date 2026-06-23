'use strict';
/**
 * queueTask
 */

var queueTask_B21AB120_7E07_1036_A1DE_1_Controller = BaseController.extend({
	/**
	 * Constructor function to handle the initialization of the controller.
	 */
	init: function($scope, restClient, eventBus, log, config, LocalizationService) {
		try {
			/*
			 * Initialize the BaseController with the $scope, eventBus and restClient object
			 */
			this._super($scope, eventBus, restClient, config);
			this.$scope.URLS = this.URLS;
			this.$scope.restClient = restClient;
			this.$scope.eventBus = eventBus;
			this.$scope.taskInfo = {};
			this.$scope.instance = "queueTask_B21AB120_7E07_1036_A1DE_1_Controller";
			this.$scope.config=config;
			this.$scope.$on("localizeResourcesUpdated", function(event,object){
				this.$scope.config.geti18n = function() { return LocalizationService.dictionary; };
			});
			
			if(LocalizationService.dictionary){
				this.$scope.config.geti18n = function() { return LocalizationService.dictionary; };
			}
			
			if(isEmptyValue(this.$scope.config.params.taskTypeID))
				this.$scope.isGadgetLoadingError = true;
			else
				this.$scope.isGadgetLoadingError = false;
			
			
			
		} catch (exception) {
			console.error("Gadget Exception in init block of queueTask_B21AB120_7E07_1036_A1DE_1_Controller: " + exception);
		}

	},

	defineListeners: function() {
		this._super();
		this.$scope.eventBus.addEventListener("START_TASK_DASHBOARD_LOADED",this._handleEvents());
	},

	destroy: function(event) {
    	this.$scope.$on('$destroy', this.destroy.bind(this));
   		this.$scope.eventBus.removeEventListener("START_TASK_DASHBOARD_LOADED",this._handleEvents.bind(this));		
	},

	_handleEvents: function(eventType, payload, context) {
		switch(eventType){
			case "START_TASK_DASHBOARD_LOADED" :
				this.$scope.config.params.taskTypeID = payload.typeId;
		}
	},

	defineScope: function() {
		try {
			var _this = this;

			this.$scope.startTask = function(){
				var taskTypeID = _this.$scope.config.params.taskTypeID;
				var payload = {
						"taskTypeID" : taskTypeID,
						"TaskQueueInfo" : _this.$scope.taskInfo
				}
				
				if(taskTypeID){					
					_this.$scope.restClient.invoke(REST_URLS.QUEUE_TASK_POST, function(response,status, headers, config,scope){
						scope.eventBus.fireEvent(NotificationConstants.SUCCESS, "Task started successfully : Task ID :"+ response.taskID);
					}, function(response,status, headers, config,scope){
						scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.QUEUE_TASK_POST.url,"source":scope.instance});
					}, null, payload, _this.$scope);
				} else {
					scope.eventBus.fireEvent(NotificationConstants.ERROR, {"message":MessageConstants.RESTCALL_ERROR  +REST_URLS.QUEUE_TASK_POST.url,"source":scope.instance});
				}
				
			}
			
			this.$scope.cancel = function(){
				_this.$scope.eventBus.fireEvent("GADGET_MODEL_CLOSE_EVENT");
			}
			//Add your business logic here   
		} catch (exception) {
			console.error("Gadget Exception in defineScope block of queueTask_B21AB120_7E07_1036_A1DE_1_Controller: " + exception);
		}
	},

	/**
	 * Object to define the REST URLs to connect to
	 */
	//@auto-generate-urls-start
	URLS: {
		REST_URL_GET: {
			url: 'http://localhost:8585/rest',
			method: 'GET'
		}
	},
	//@auto-generate-urls-end
});

/*
 * Injecting the Controller with the required services. Objects will be injected into the init function in their respective order
 */
queueTask_B21AB120_7E07_1036_A1DE_1_Controller.$inject = ['$scope', 'RestServiceProvider', 'EventBus', '$log', 'config', 'LocalizationService'];