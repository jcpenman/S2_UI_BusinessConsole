// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var BaseDirective = Classes.extend({

	$scope : null,
	eventBus : null,
	restClient : null,
	config : null,


	/**
	 * Initialize Directive
	 * 
	 * @param $scope,
	 *            current  scope
	 */
	init : function($scope,EventBus,RestClient,config) {
		this.$scope = $scope;
		this.eventBus = EventBus;
		this.restClient = RestClient;
		this.config = config;
		this.defineListeners();
		this.defineScope();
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
	},

	/**
	 * Triggered when controller is about to be destroyed, clear all remaining
	 * values.
	 */
	destroy : function(event) {
		// OVERRIDE
	}
});

BaseDirective.$inject = [ '$scope' ];
