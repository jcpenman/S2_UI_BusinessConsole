
// Copyright (c) 2006-2017 Software AG, Darmstadt, Germany and/or Software AG USA Inc., Reston, VA, USA, and/or its subsidiaries and/or its affiliates and/or their licensors.

var imageUrl;
var imageDataUrl;

angular.module('SBPM.image', []).directive('image',['$q',function ($q){
	'use strict';

	var URL = window.URL || window.webkitURL;

	var getResizeArea = function() {
		var resizeAreaId = 'fileupload-resize-area';

		var resizeArea = document.getElementById(resizeAreaId);

		if (!resizeArea) {
			resizeArea = document.createElement('canvas');
			resizeArea.id = resizeAreaId;
			resizeArea.style.visibility = 'hidden';
			document.body.appendChild(resizeArea);
		}

		return resizeArea;
	};

	var resizeImage = function(origImage, options) {
		var quality = options.resizeQuality || 0.1;
		var type = options.resizeType || 'image/jpg';

		var canvas = getResizeArea();
		canvas.width = 200;
		canvas.height = 200;

		// draw image on canvas
		var ctx = canvas.getContext("2d");
		ctx.drawImage(origImage, 0, 0, 200, 200);

		// get the data from canvas as 70% jpg (or specified type).
		return canvas.toDataURL(type, quality);
	};

	var createImage = function(url, callback) {
		var image = new Image();
		image.onload = function() {
			callback(image);
		};
		image.src = url;
	};

	var fileToDataURL = function(file) {
		var deferred = $q.defer();
		var reader = new FileReader();
		reader.onload = function(e) {
			deferred.resolve(e.target.result);
		};
		reader.readAsDataURL(file);
		return deferred.promise;
	};

	return {
		restrict : 'A',
		scope : {
			image : '=',
			resizeMaxHeight : '@?',
			resizeMaxWidth : '@?',
			resizeQuality : '@?',
			resizeType : '@?'
		},

		link : function postLink(scope, element, attrs, ctrl) {

			var doResizing = function(imageResult, callback) {
				createImage(imageResult.url, function(image) {
					var dataURL = resizeImage(image, scope);
					imageResult.resized = {
						dataURL : dataURL,
						type : dataURL.match(/:(.+\/.+);/)[1]
					};
					callback(imageResult);
					
					
					imageUrl = imageResult.resized.dataURL;
					imageDataUrl = imageResult.resized.dataURL;
					var imageUrlArray = imageUrl.split(",");
					imageUrl = imageUrlArray[imageUrlArray.length-1];
					
					
					var jsonData = {
							"profilePic" : imageUrl,
							"profilePicMimeType" : "image/jpeg"
						};
						scope.jsonData = jsonData;
					
				});
			};

			var applyScope = function(imageResult) {
				scope.$apply(function() {
					// console.log(imageResult);
					
					if (attrs.multiple)
						scope.image.push(imageResult);
					else
						scope.image = imageResult;
				});
			};

			element.bind('change', function(evt) {
				// when multiple always return an array of images
				if (attrs.multiple)
					scope.image = [];

				var files = evt.target.files;
				for ( var i = 0; i < files.length; i++) {
					// create a result object for each file in files
					var imageResult = {
						file : files[i],
						url : URL.createObjectURL(files[i])
					};

					fileToDataURL(files[i]).then(function(dataURL) {
						imageResult.dataURL = dataURL;
					});

					if (scope.resizeMaxHeight || scope.resizeMaxWidth) { // resize
																			// image
						doResizing(imageResult, function(imageResult) {
							applyScope(imageResult);

						});
					} else { // no resizing
						applyScope(imageResult);
					}
				}
			});
		}
	};
}]);