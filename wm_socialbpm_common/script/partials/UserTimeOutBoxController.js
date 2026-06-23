
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var UserTimeOutBoxController = BaseController.extend({

	$scope : null,
	eventBus:null,
	restClient:null,
	

	/**
	 * Initialize Controller
	 *
	 * @param $scope:current controller scope
	 * @param EventBus: Global Event Bus
	 */
	init : function(scope,eventBus,restClient,SharedService,PartialsLoaderService) {
		 /*
         * Initialize the BaseController with the $scope, eventBus and restClient object 
         */
		this._super(scope,eventBus,restClient);
		this.$scope.sharedService = SharedService;
		this.$scope.partialsLoaderService = PartialsLoaderService;
		 
	},
	
	defineListeners:function(){
        this._super();
        this.eventBus.addEventListener("UpdateSessionCountDown", this._handleEvents.bind(this));
	},
 
	 destroy : function(event) {
		 this.eventBus.removeEventListener("UpdateSessionCountDown", this._handleEvents.bind(this));
	 },
 
	 _handleEvents:function(eventType,payload,context){
		 var userTimeoutInstance = this;
		 switch (eventType) {
			case "UpdateSessionCountDown":
				userTimeoutInstance.$scope.partialsLoaderService.userTimeoutModalInstance.payload.errorMessage = payload;
				userTimeoutInstance.$scope.$apply();
				break;
		}
	 },
 
	 defineScope : function() {
	      
	 },
});
UserTimeOutBoxController.$inject = [ '$scope','EventBus','RestServiceProvider','SharedService','PartialsLoaderService'];
/**
 * 
 */