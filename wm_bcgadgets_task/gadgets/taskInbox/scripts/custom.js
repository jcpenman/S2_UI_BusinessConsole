// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.


'use strict';
//Add your angular modules/services/directives here

taskInbox_4C99F027_0098_1034_BE81_1_module.directive('select2dir',['EventBus', 'SharedService', function (eventBus, SharedService) {
return {
    restrict: 'E, A, C',
    link: function (scope, element, attrs, controller) {     
    	
    	var sharedService = SharedService;
    	var selfScope = scope;
    	
    	element.select2({
    		data: Object.values(scope.config.inboxList).slice(1,Object.values(scope.config.inboxList).length),
    		value: Object.keys(scope.config.inboxList).slice(1,Object.keys(scope.config.inboxList).length),
    	    tags: true,
    	    tokenSeparators: [','], 
    	    placeholder: selfScope.config.geti18n().SBPCORI0934,
    	    multiple: true,
    	});
 
    }
};
}]);


taskInbox_4C99F027_0098_1034_BE81_1_module.directive('lmcolumnorder', ['EventBus', 'SharedService', 'RestServiceProvider', 'ListManagementService', function (eventBus, SharedService, RestServiceProvider, LMService){
	return {
		restrict: 'E, A, C',
		link: function(scope, element, attrs, controller) {
			var restClient = RestServiceProvider;
			var lmService = LMService;
			var taskTypeId = scope.config.params.inboxId;
			var taskFields = [{fieldName: "CUSTOM ID"}, {fieldName: "STATUS"}, {fieldName: "TASK NAME"}, {fieldName: "CREATED BY"}, 
				{fieldName: "ASSIGNED TO"}, {fieldName: "LAST ACCEPTED BY"}, 
				{fieldName: "COLLABORATION TASK"}, {fieldName: "CREATED DATE"}, {fieldName: "DESCRIPTION"}, 
				{fieldName: "EXPIRATION DATE"}, {fieldName: "MODIFIED BY"}, {fieldName: "LAST MODIFIED DATE"},
				{fieldName: "PARENT TASK ID"}, {fieldName: "PRIORITY"}, {fieldName: "TASK ID"}, {fieldName: "TASK TYPE"}, 
				{fieldName: "TASK TYPE NAME"}, {fieldName: "VERSION"}, {fieldName: "DELEGATION TO"}, {fieldName: "DELEGATION FROM"},
				{fieldName: "IS MANDATORY"}, {fieldName: "TASK SCHEDULE DATE"}];
			scope.config.sortedColumns = [];
			if (taskTypeId !== 'defaultInbox') {
				restClient.invoke(REST_URLS.TASK_INDEX_FIELDS_GET, function(response, status, headers, config) {
					var allFields = [];
					if (response !== null) {
						var bdFields = response.taskBusinessDataField;
						allFields = bdFields.concat(taskFields);
						scope.allFields = allFields;
						// var configuredFields = scope.config.params.sortedColumns ? scope.config.params.sortedColumns : [];
						var configuredFieldString = scope.config.params.sortedColumnsString ? scope.config.params.sortedColumnsString : '';
						var configuredFields = [];
						if (configuredFieldString) {
							var fields = configuredFieldString.split('#');
							for (var i = 0; i < fields.length; i++) {
								var field = fields[i];
								var fieldDetails = field.split('&&');
								var obj = {};
								for (var j = 0; j < fieldDetails.length; j++) {
									var f = fieldDetails[j];
									var fName = f.split('_@_');
									if (fName.length > 1) {
										obj[fName[0]] = fName[1];
									} else if (fName.length === 1) {
										obj['fieldName'] = fName[0];
									}
								}
								if (Object.keys(obj).length>0) {
									configuredFields.push(obj);
								}
							}
						}
						scope.config.sortedColumns = configuredFields;
						if (configuredFields && configuredFields.length > 0) {
							// remove items on column2
							var matchedFields = [];
							for (var i = 0; i < configuredFields.length; i++) {
								var matchedField = allFields.find(function(f) {return f.fieldName === configuredFields[i].fieldName});
								if (matchedField) {
									allFields.splice(allFields.indexOf(matchedField), 1);
								}
							}
						} else {
							// initialize
							scope.config.sortedColumns = [];
						}
					} else {
						allFields = [].concat(taskFields);
					}
					scope.allFields = allFields;
					element.find('.col-group1, .col-group2').sortable({
						connectWith: ".sort-group",
						cursor:'move',
						update: function(event, ui) {
							if (event.target.hasClassName('col-group1')) {
								var fields = [];
								var childElements = event.target.childElements();
								for (var i = 0; i < childElements.length; i++) {
									var fieldName = childElements[i].getAttribute('data-fieldName');
									var fieldIndexed = childElements[i].getAttribute('data-indexed');
									var displayFieldName = childElements[i].getAttribute('data-displayFieldName');
									var type = childElements[i].getAttribute('data-type');
									var fieldString = '';
									if (fieldIndexed === 'true') {
										// it is a bd field
										var field = {displayFieldName: displayFieldName, fieldName: fieldName, indexed: fieldIndexed, type: type};
										for (var k in field) {
											if (field.hasOwnProperty(k)) {
												var sep = fieldString ? '&&' : '';
												fieldString +=  sep + k + '_@_' + field[k];
											}
										}
									} else {
										fieldString= 'fieldName' + '_@_' + fieldName;
									}
									fields.push(fieldString);
								}
								scope.config.params.sortedColumnsString = fields.join('#');
							} else if (event.target.hasClassName('col-group2')) {
								// update allfields if field is not found
								var store = [];
								var childElements = event.target.childElements();
								for (var i = 0; i < childElements.length; i++) {
									var fieldName = childElements[i].getAttribute('data-fieldName');
									if (fieldName) {
										var field = allFields.find(function(f){return f.fieldName === fieldName});
										if (!field) {
											allFields.push(field);
										}
									}
								}
							}
						},
						helper: "clone",
						forcePlaceholderSize: true,
						placeholder: 'sortable-placeholder'
				   });
				}, function(error){
					console.log('error');
				}, "", "", null, taskTypeId);
			}

		}
	
	};
}]);