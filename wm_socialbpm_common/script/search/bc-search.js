// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var searchModule = angular.module("BC.SavedSearch", []);
searchModule.directive('bcSavedSearch', [ function() {
	return {
		templateUrl : '/socialBPMCommon/script/search/SearchContainer.xhtml',
		controller : 'bcSavedSearchController'
	}
} ]);

searchModule.controller('bcSavedSearchController', function($scope) {
	
	$scope.executeExistingSavedSearchHandler = function() {

	}

	$scope.loadSavedSearchTabClickHandler = function() {

	}

	$scope.clearExistingSavedSearchHandle = function() {
	
	}

	$scope.updateExistingSavedSearchHandler = function() {
	
	}

	$scope.deleteExistingSavedSearchHandler = function() {
	
	}

	$scope.executeNewSavedSearchHandler = function() {
	
	}

	$scope.createNewSavedSearchHandler = function() {
	
	}

});
